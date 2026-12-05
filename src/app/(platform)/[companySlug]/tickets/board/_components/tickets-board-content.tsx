import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { and, desc, eq, inArray } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { TicketsCard } from "./ticket-card";
import { can } from "@/lib/can";
import { cacheTags } from "@/lib/cache-tags";

type Props = {
  userId: string;
  companyId: string;
};

const DONE_BOARD_LIMIT = 50;

function getCachedBoardTickets(companyId: string) {
  return unstable_cache(
    async () => {
      const ticketRelations = {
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
      } as const;

      const [activeTickets, doneTickets] = await Promise.all([
        db.query.ticketTable.findMany({
          with: ticketRelations,
          where: and(
            eq(ticketTable.companyId, companyId),
            inArray(ticketTable.status, ["OPEN", "IN_PROGRESS"]),
          ),
          orderBy: desc(ticketTable.createdAt),
          limit: 200,
        }),
        db.query.ticketTable.findMany({
          with: ticketRelations,
          where: and(
            eq(ticketTable.companyId, companyId),
            eq(ticketTable.status, "DONE"),
          ),
          orderBy: [desc(ticketTable.finishedAt), desc(ticketTable.createdAt)],
          limit: DONE_BOARD_LIMIT,
        }),
      ]);

      return [...activeTickets, ...doneTickets];
    },
    [`tickets:board:${companyId}`],
    {
      tags: [cacheTags.tickets(companyId)],
    },
  )();
}

export default async function TicketsBoardContent({ userId, companyId }: Props) {
  const [canChangeStatus, tickets] = await Promise.all([
    userId ? can(userId, "ticket:close", { companyId }) : Promise.resolve(false),
    getCachedBoardTickets(companyId),
  ]);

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
