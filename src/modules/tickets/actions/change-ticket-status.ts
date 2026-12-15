"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { DomainError } from "@/server/errors";
import { inCompany } from "@/server/tenant-scope";
import { getTicketForStatus } from "../queries/get-ticket-for-status";
import { isTicketParticipant } from "../rules/participation";
import { statusUpdate, transitionError } from "../rules/status";
import { inputSchema } from "../schemas/change-ticket-status";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { refresh } from "next/cache";

export const changeTicketStatus = permissionActionClient("ticket:close")
  .inputSchema(inputSchema)
  .action(async ({ ctx: { user }, parsedInput }) => {
    const ticket = await getTicketForStatus(user.companyId, parsedInput.ticketId);
    if (!ticket) throw new DomainError("NOT_FOUND", "Chamado não encontrado");
    if (!isTicketParticipant(user, ticket)) {
      throw new DomainError("FORBIDDEN", "Sem permissão para alterar o status.");
    }

    const error = transitionError(
      ticket.status,
      parsedInput.newStatus,
      ticket.assignments.length > 0,
    );
    if (error) throw new DomainError("INVALID_STATE", error);

    const [updated] = await db
      .update(ticketTable)
      .set(statusUpdate(parsedInput.newStatus, new Date()))
      .where(
        inCompany(
          ticketTable,
          user.companyId,
          eq(ticketTable.id, ticket.id),
          eq(ticketTable.status, ticket.status),
        ),
      )
      .returning({ id: ticketTable.id });

    if (!updated) {
      throw new DomainError("INVALID_STATE", "O chamado mudou. Atualize a página.");
    }

    invalidate(user.companyId, "ticketChanged");
    refresh();
    return { success: true };
  });
