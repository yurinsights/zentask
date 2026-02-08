import { HeadingTitle } from "@/components/ui/texts";
import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { desc, inArray } from "drizzle-orm";
import { TicketsCard } from "./_components/ticket-card";

export default async function TicketsBoardPage() {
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Painel de Chamados</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja os chamados organizados por status e acompanhe o progresso de
            cada um.
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {["OPEN", "IN_PROGRESS", "DONE"].map((status) => (
          <TicketsCard
            key={status}
            status={status}
            tickets={ticketsByStatus[status] || []}
          />
        ))}
      </div>
    </div>
  );
}
