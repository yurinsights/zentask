import { hashPassword } from "better-auth/crypto";
import { validateCollaboratorRelations } from "./queries/validate-collaborator-relations";
import { addDays } from "date-fns";
import { and, eq, gt, isNull, lte, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { accountTable, companyTable, inviteTable, userTable } from "@/db/schema";
import { DomainError } from "@/server/errors";
import { logFailure } from "@/server/logger";
import type { InviteCollaboratorValues } from "./schemas/invite-collaborator";

type Delivery = "sent" | "rejected" | "unknown";

export async function issueInvitation<T extends Record<string, unknown>>(
  db: PgDatabase<PgQueryResultHKT, T>,
  companyId: string,
  input: InviteCollaboratorValues,
  deliver: (invite: { id: string; email: string; token: string }) => Promise<Delivery>,
) {
  const email = input.email.trim().toLowerCase();
  const pending = and(
    eq(inviteTable.companyId, companyId),
    sql`lower(btrim(${inviteTable.email})) = ${email}`,
    isNull(inviteTable.acceptedAt),
    isNull(inviteTable.cancelledAt),
  );
  const invite = { id: crypto.randomUUID(), token: crypto.randomUUID(), email };
  const duplicate = await db.transaction(async (tx) => {
    if (!(await validateCollaboratorRelations(companyId, input, tx))) {
      throw new DomainError("INVALID_STATE", "Setor, cargo ou função inválidos para esta empresa.");
    }
    const now = new Date();
    const closed = await tx.update(inviteTable).set({ cancelledAt: now })
      .where(and(pending, input.replaceId
        ? eq(inviteTable.id, input.replaceId)
        : lte(inviteTable.expiresAt, now)))
      .returning({ createdAt: inviteTable.createdAt });
    if (input.replaceId) {
      if (!closed.length) {
        throw new DomainError("INVALID_STATE", "O convite mudou. Confira os dados e tente novamente.");
      }
      if (now.getTime() - closed[0].createdAt.getTime() < 60_000) {
        throw new DomainError("INVALID_STATE", "Aguarde um minuto entre envios.");
      }
    }

    const [user] = await tx.select({ id: userTable.id }).from(userTable)
      .where(eq(userTable.email, email)).limit(1);
    if (user) throw new DomainError("INVALID_STATE", "Já existe um usuário cadastrado com este e-mail.");

    const [created] = await tx.insert(inviteTable).values({
      ...invite, companyId, roleId: input.roleId, jobRoleId: input.jobRoleId,
      sectorId: input.sectorId || null, createdAt: now,
      expiresAt: addDays(now, 2), deliveryStatus: "pending",
    }).onConflictDoNothing().returning({ id: inviteTable.id });
    if (created) return null;

    const [existing] = await tx.select({ id: inviteTable.id }).from(inviteTable).where(pending);
    if (!existing || input.replaceId) {
      throw new DomainError("INVALID_STATE", "O convite mudou. Confira os dados e tente novamente.");
    }
    return existing.id;
  });
  if (duplicate) return { success: false, replaceId: duplicate, message: "Já existe um convite pendente para este e-mail." };

  // The provider may already have delivered the link when a request times out.
  let status: Delivery;
  try {
    status = await deliver(invite);
  } catch {
    status = "unknown";
  }
  await db.update(inviteTable).set({ deliveryStatus: status }).where(eq(inviteTable.id, invite.id));
  if (status !== "sent") {
    logFailure(`send-invite-${status}`, new DomainError("DELIVERY_FAILED", status), companyId);
    return {
      success: false, replaceId: invite.id,
      message: status === "rejected" ? "O envio foi recusado." : "Não foi possível confirmar o envio. O link pode ter chegado.",
    };
  }
  return { success: true };
}

export async function redeemInvitation<T extends Record<string, unknown>>(
  db: PgDatabase<PgQueryResultHKT, T>,
  { token, name, password }: { token: string; name: string; password: string },
) {
  const [pending] = await db
    .select({ id: inviteTable.id })
    .from(inviteTable)
    .where(and(
      eq(inviteTable.token, token),
      isNull(inviteTable.acceptedAt),
      isNull(inviteTable.cancelledAt),
      gt(inviteTable.expiresAt, new Date()),
    ));
  if (!pending) throw new DomainError("INVALID_STATE", "Convite inválido ou expirado.");

  // Hash outside the transaction. Only the conditional update can consume the token.
  const passwordHash = await hashPassword(password);
  return db.transaction(async (tx) => {
    const now = new Date();
    const [invite] = await tx.update(inviteTable)
      .set({ acceptedAt: now })
      .where(and(
        eq(inviteTable.id, pending.id),
        eq(inviteTable.token, token),
        isNull(inviteTable.acceptedAt),
        isNull(inviteTable.cancelledAt),
        gt(inviteTable.expiresAt, now),
      ))
      .returning();

    if (!invite) throw new DomainError("INVALID_STATE", "Convite inválido ou expirado.");

    const [company] = await tx.select({ id: companyTable.id })
      .from(companyTable)
      .where(and(
        eq(companyTable.id, invite.companyId),
        eq(companyTable.isActive, true),
      ));
    if (!company || !(await validateCollaboratorRelations(invite.companyId, invite, tx))) {
      throw new DomainError("INVALID_STATE", "Solicite um novo convite à empresa.");
    }

    const [user] = await tx.insert(userTable).values({
      id: crypto.randomUUID(),
      email: invite.email.trim().toLowerCase(),
      emailVerified: true,
      name,
      companyId: invite.companyId,
      jobRoleId: invite.jobRoleId,
      roleId: invite.roleId,
      sectorId: invite.sectorId,
    }).onConflictDoNothing().returning({ id: userTable.id });
    if (!user) throw new DomainError("INVALID_STATE", "Já existe uma conta para este e-mail.");

    await tx.insert(accountTable).values({
      id: crypto.randomUUID(),
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: passwordHash,
    });
    return invite.companyId;
  });
}
