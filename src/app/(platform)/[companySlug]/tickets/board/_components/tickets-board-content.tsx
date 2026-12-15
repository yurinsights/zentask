import { TicketsCard } from "./ticket-card";
import { getCachedBoardTickets } from "@/modules/tickets/queries/get-board-tickets";
import { isTicketParticipant } from "@/modules/tickets/rules/participation";
import type { ServerUser } from "@/types/server-user";

export default async function TicketsBoardContent({ user }: { user: ServerUser }) {
  const rows = await getCachedBoardTickets(user.companyId);
  const allowed = user.permissions.includes("ticket:close");
  const tickets = rows.map(ticket => ({
    ...ticket,
    canChangeStatus: allowed && isTicketParticipant(user, ticket),
  }));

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
        />
      ))}
    </div>
  );
}
