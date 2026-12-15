type Actor = { id: string; companyId: string };
type Ticket = { companyId: string; createdById: string; assignments: { userId: string }[] };

// Resource-level check after the role permission has been verified.
export function isTicketParticipant(actor: Actor, ticket: Ticket) {
  return actor.companyId === ticket.companyId && (
    ticket.createdById === actor.id ||
    ticket.assignments.some(({ userId }) => userId === actor.id)
  );
}
