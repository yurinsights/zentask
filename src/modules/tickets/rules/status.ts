export type TicketStatus = "OPEN" | "IN_PROGRESS" | "DONE";

export function transitionError(current: TicketStatus, next: TicketStatus, assigned: boolean) {
  if (current === next) return "O chamado já está neste status.";
  if (next !== "OPEN" && !assigned) {
    return "É preciso um responsável ativo. Se o chamado estiver finalizado, reabra em aberto.";
  }
  return null;
}

export function statusUpdate(status: TicketStatus, now: Date) {
  return { status, updatedAt: now, finishedAt: status === "DONE" ? now : null };
}
