import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { desc, inArray } from "drizzle-orm";
import { TicketsCard } from "./ticket-card";
import { can } from "@/lib/can";

type Props = {
  userId: string;
};

export default async function TicketsBoardContent({ userId }: Props) {
  const canChangeStatus = userId ? await can(userId, "ticket:assign") : false;
  const tickets = await db.query.ticketTable.findMany({
    with: {
      company: true,
      sector: true,
      createdBy: true,
      assignments: {
        with: { user: true },
      },
    },
    where: inArray(ticketTable.status, ["OPEN", "IN_PROGRESS", "DONE"]),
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
    <div className="grid grid-cols-3 gap-3">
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
