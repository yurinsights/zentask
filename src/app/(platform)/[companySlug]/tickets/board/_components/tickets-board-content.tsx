import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { and, desc, eq, inArray } from "drizzle-orm";
import { TicketsCard } from "./ticket-card";
import { can } from "@/lib/can";

type Props = {
  userId: string;
  companyId: string;
};

export default async function TicketsBoardContent({ userId, companyId }: Props) {
  const canChangeStatus = userId ? await can(userId, "ticket:assign") : false;
  const tickets = await db.query.ticketTable.findMany({
    with: {
      company: {
        columns: { name: true },
      },
      sector: {
        columns: { name: true },
      },
      createdBy: {
        columns: { id: true, name: true },
      },
      assignments: {
        with: {
          user: {
            columns: { id: true, name: true },
          },
        },
      },
    },
    where: and(
      eq(ticketTable.companyId, companyId),
      inArray(ticketTable.status, ["OPEN", "IN_PROGRESS", "DONE"]),
    ),
    orderBy: desc(ticketTable.createdAt),
  });

  const ticketsByStatus = tickets.reduce(
    (acc, ticket) => {
      if (!acc[ticket.status]) acc[ticket.status] = [];
      acc[ticket.status].push(ticket);
      return acc;
    },
    {} as Record<string, typeof tickets>,
  );

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-start">
      {["OPEN", "IN_PROGRESS", "DONE"].map((status) => (
        <TicketsCard
          key={status}
          status={status}
          tickets={ticketsByStatus[status] || []}
          canChangeStatus={canChangeStatus}
        />
      ))}
    </div>
  );
}
