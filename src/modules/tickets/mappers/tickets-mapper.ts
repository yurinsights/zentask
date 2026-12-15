import { TicketRow } from "../types/ticket-row";
import { TicketWithRelations } from "../types/ticket-types";

export function mapTicketsToRows(
  tickets: TicketWithRelations[]
): TicketRow[] {
  return tickets.map((t) => {
    return {
      id: t.id,
      title: t.title,
      description: t.description,
      ticketNumber: t.ticketNumber,
      status: t.status,
      priority: t.priority,

      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt
        ? t.updatedAt.toISOString()
        : t.createdAt.toISOString(),
      finishedAt: t.finishedAt
        ? t.finishedAt.toISOString()
        : null,

      companyId: t.companyId,

      sector: t.sector?.name ?? "-",
      sectorId: t.sectorId,

      createdBy: t.createdBy.name,

      version: t.version,
      assignedTo: t.assignments.map(a => a.user.name).join(", ") || null,
      assignedIds: t.assignments.map(a => a.user.id),
    };
  });
}
