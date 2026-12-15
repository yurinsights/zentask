import { and, eq, inArray, ne, notInArray } from "drizzle-orm";
import type { db } from "@/db";
import {
  roleTable,
  ticketAssignmentTable as assignments,
  ticketTable as tickets,
  userTable as users,
} from "@/db/schema";
import { eligibleTechnician } from "@/modules/collaborators/queries/eligibility";
import { DomainError } from "@/server/errors";
import { isTicketParticipant } from "./rules/participation";
import {
  statusUpdate,
  transitionError,
  type TicketStatus,
} from "./rules/status";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Actor = { id: string; companyId: string };
type Change = { ticketId: string; version: number } & (
  | { newStatus: TicketStatus }
  | { userIds: string[] }
);

function conflict() {
  return new DomainError(
    "INVALID_STATE",
    "O chamado mudou. Atualize a página e tente novamente.",
  );
}

// Run after updating the user, while holding the user row lock. A concurrent
// assignment must recheck eligibility under a shared lock before it can commit.
export async function checkActiveAssignments(
  tx: Transaction,
  companyId: string,
  userId: string,
) {
  const [eligible] = await tx
    .select({ id: users.id })
    .from(users)
    .innerJoin(roleTable, eq(users.roleId, roleTable.id))
    .where(and(eq(users.id, userId), eligibleTechnician(companyId)));
  if (eligible) return;

  const [active] = await tx
    .select({ id: tickets.id })
    .from(tickets)
    .innerJoin(assignments, eq(assignments.ticketId, tickets.id))
    .where(
      and(
        eq(tickets.companyId, companyId),
        ne(tickets.status, "DONE"),
        eq(assignments.userId, userId),
      ),
    )
    .limit(1);
  if (active)
    throw new DomainError(
      "INVALID_STATE",
      "Redistribua os chamados ativos deste colaborador antes de continuar.",
    );
}

export async function mutateTicket(
  database: typeof db,
  actor: Actor,
  change: Change,
) {
  return database.transaction(async (tx) => {
    const scope = and(
      eq(tickets.companyId, actor.companyId),
      eq(tickets.id, change.ticketId),
    );
    const [ticket] = await tx.select().from(tickets).where(scope).for("update");
    if (!ticket) throw new DomainError("NOT_FOUND", "Chamado não encontrado.");
    if (ticket.version !== change.version) throw conflict();

    const current = await tx
      .select({ userId: assignments.userId })
      .from(assignments)
      .where(eq(assignments.ticketId, ticket.id));
    const ids =
      "userIds" in change
        ? [...new Set(change.userIds)]
        : current.map((row) => row.userId);
    const eligible = await tx
      .select({ userId: users.id })
      .from(users)
      .innerJoin(roleTable, eq(users.roleId, roleTable.id))
      .where(and(inArray(users.id, ids), eligibleTechnician(actor.companyId)))
      .orderBy(users.id)
      .for("share", { of: users });

    const now = new Date();
    if ("userIds" in change) {
      if (ticket.status === "DONE") {
        throw new DomainError(
          "INVALID_STATE",
          "Reabra o chamado antes de alterar os responsáveis.",
        );
      }
      if (!ids.length || ids.length !== eligible.length) {
        throw new DomainError(
          "INVALID_STATE",
          "Selecione técnicos ou administradores ativos da empresa.",
        );
      }
      await tx
        .delete(assignments)
        .where(
          and(
            eq(assignments.ticketId, ticket.id),
            notInArray(assignments.userId, ids),
          ),
        );
      await tx
        .insert(assignments)
        .values(
          ids.map((userId) => ({
            id: crypto.randomUUID(),
            ticketId: ticket.id,
            userId,
          })),
        )
        .onConflictDoNothing();
    } else {
      if (!isTicketParticipant(actor, { ...ticket, assignments: eligible })) {
        throw new DomainError(
          "FORBIDDEN",
          "Sem permissão para alterar o status.",
        );
      }
      const error = transitionError(
        ticket.status,
        change.newStatus,
        eligible.length > 0,
      );
      if (error) throw new DomainError("INVALID_STATE", error);
      if (eligible.length !== current.length) {
        await tx.delete(assignments).where(
          and(
            eq(assignments.ticketId, ticket.id),
            notInArray(
              assignments.userId,
              eligible.map((row) => row.userId),
            ),
          ),
        );
      }
    }

    const [updated] = await tx
      .update(tickets)
      .set({
        ...("newStatus" in change
          ? statusUpdate(change.newStatus, now)
          : { updatedAt: now }),
        version: change.version + 1,
      })
      .where(and(scope, eq(tickets.version, change.version)))
      .returning({ version: tickets.version });
    if (!updated) throw conflict();
    return {
      ...updated,
      assignmentsChanged: "userIds" in change || current.length !== eligible.length,
    };
  });
}
