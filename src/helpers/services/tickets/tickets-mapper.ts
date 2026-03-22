import { TicketRow } from "@/features/types/ticket-row";
import { TicketWithRelations } from "./ticket-types";

export function mapTicketsToRows(
  tickets: TicketWithRelations[]
): TicketRow[] {
  return tickets.map((t) => {
    const assigned = t.assignments[0] ?? null;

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

      assignedTo: assigned?.user.name ?? null,
      assignedToId: assigned?.user.id ?? null,
    };
  });
}
