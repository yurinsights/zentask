export type TicketStatus = "OPEN" | "IN_PROGRESS" | "DONE";

export function transitionError(current: TicketStatus, next: TicketStatus, assigned: boolean) {
  if (current === next) return "O chamado já está neste status.";
  if (current === "OPEN" && !assigned) {
    return "Atribua um responsável antes de alterar o status.";
  }
  return null;
}

export function statusUpdate(status: TicketStatus, now: Date) {
  return { status, updatedAt: now, finishedAt: status === "DONE" ? now : null };
}
