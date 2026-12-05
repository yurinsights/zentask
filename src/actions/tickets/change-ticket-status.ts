"use server";

import { db } from "@/db";
import { ticketAssignmentTable, ticketTable } from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { and, eq } from "drizzle-orm";
import { can } from "@/lib/can";
import z from "zod";
import { actionClient } from "@/lib/action-client";
import { cacheTags } from "@/lib/cache-tags";
import { revalidateTag, refresh } from "next/cache";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "DONE";

const allowedTransitions: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["IN_PROGRESS", "DONE"],
  IN_PROGRESS: ["DONE", "OPEN"],
  DONE: ["OPEN", "IN_PROGRESS"],
};

const inputSchema = z.object({
  ticketId: z.string(),
  newStatus: z.enum(["OPEN", "IN_PROGRESS", "DONE"]),
});
export const changeTicketStatus = actionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput }) => {
    const user = await getServerUser();

    if (!user) throw new Error("Unauthorized");

    const ticket = await db.query.ticketTable.findFirst({
      where: and(
        eq(ticketTable.id, parsedInput.ticketId),
        eq(ticketTable.companyId, user.companyId),
      ),
      columns: {
        id: true,
        companyId: true,
        status: true,
        createdById: true,
      },
    });

    if (!ticket) throw new Error("Chamado não encontrado");

    const allowed = await can(user.id, "ticket:close", {
      ticketId: ticket.id,
      companyId: ticket.companyId,
    });

    if (!allowed) throw new Error("Sem permissão para alterar status");

    const assignments = await db.query.ticketAssignmentTable.findFirst({
      where: and(eq(ticketAssignmentTable.ticketId, parsedInput.ticketId)),
    });

    if (
      ticket.status === "OPEN" &&
      !assignments &&
      parsedInput.newStatus !== "OPEN"
    ) {
      return {
        success: false,
        error: [
          "Este chamado precisa de um responsável antes de alterar o status",
        ],
        description:
          "Não é possível alterar o status de um ticket sem que ele tivesse um responsável atribuído",
      };
    }

    const currentStatus = ticket.status.toUpperCase() as TicketStatus;

    if (!(currentStatus in allowedTransitions)) {
      throw new Error("Status atual inválido");
    }

    if (!allowedTransitions[currentStatus].includes(parsedInput.newStatus)) {
      throw new Error(
        `Transição de status inválida: ${currentStatus} para ${parsedInput.newStatus}`,
      );
    }

    await db
      .update(ticketTable)
      .set({
        status: parsedInput.newStatus,
        updatedAt: new Date(),
        finishedAt:
          parsedInput.newStatus === "DONE" ? new Date() : null,
      })
      .where(
        and(
          eq(ticketTable.id, parsedInput.ticketId),
          eq(ticketTable.companyId, user.companyId),
        ),
      );

    revalidateTag(`ticket:${parsedInput.ticketId}`, 'max');
    revalidateTag(cacheTags.tickets(ticket.companyId), 'max');
    revalidateTag(cacheTags.userTickets(ticket.companyId, ticket.createdById), 'max');
    revalidateTag(cacheTags.dashboard(ticket.companyId), 'max');
    revalidateTag(cacheTags.sectors(ticket.companyId), 'max');
    refresh();
  });
