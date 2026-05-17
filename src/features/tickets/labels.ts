export const TICKET_STATUS_LABELS: Record<string, string> = {
  OPEN: "Aberto",
  IN_PROGRESS: "Em andamento",
  DONE: "Finalizado",
};

export const TICKET_PRIORITY_LABELS: Record<string, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

export const STATUS_COLOR: Record<string, string> = {
  OPEN: "bg-green-500",
  IN_PROGRESS: "bg-yellow-500",
  DONE: "bg-blue-500",
};

export const PRIORITY_COLOR: Record<string, string> = {
  low: "bg-green-500",
  medium: "bg-yellow-500",
  high: "bg-red-500",
};
