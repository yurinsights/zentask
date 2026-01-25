export const TICKET_STATUS_LABELS: Record<string, string> = {
  open: "Aberto",
  in_progress: "Em andamento",
  closed: "Finalizado",
};

export const TICKET_PRIORITY_LABELS: Record<string, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

export const STATUS_COLOR: Record<string, string> = {
  open: "bg-yellow-500",
  in_progress: "bg-blue-500",
  closed: "bg-green-600",
};

export const PRIORITY_COLOR: Record<string, string> = {
  low: "bg-green-500",
  medium: "bg-yellow-500",
  high: "bg-red-500",
};
