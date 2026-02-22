"use server";

import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { eq } from "drizzle-orm";
import { can } from "@/lib/can";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "DONE";

const allowedTransitions: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["IN_PROGRESS"],
  IN_PROGRESS: ["DONE"],
  DONE: [],
};

export async function changeTicketStatus(
  ticketId: string,
  newStatus: TicketStatus,
) {
  const user = await getServerUser();

  if (!user) throw new Error("Unauthorized");

  const ticket = await db.query.ticketTable.findFirst({
    where: eq(ticketTable.id, ticketId),
  });

  if (!ticket) throw new Error("Chamado não encontrado");

  if (ticket.companyId !== user.companyId) throw new Error("Empresa inválida");

  const allowed = await can(user.id, "ticket:close", {
    ticketId: ticket.id,
    companyId: ticket.companyId,
  });

  if (!allowed) throw new Error("Sem permissão para alterar status");

  const currentStatus = ticket.status as TicketStatus;

  if (!allowedTransitions[currentStatus]?.includes(newStatus)) {
    throw new Error("Transição de status inválida");
  }

  await db
    .update(ticketTable)
    .set({ status: newStatus })
    .where(eq(ticketTable.id, ticketId));
}