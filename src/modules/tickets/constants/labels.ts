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
  OPEN: "bg-warning",
  IN_PROGRESS: "bg-primary",
  DONE: "bg-success",
};

export const STATUS_BADGE_STYLE: Record<string, string> = {
  OPEN: "border-warning/25 bg-warning/10 text-warning",
  IN_PROGRESS: "border-primary/25 bg-primary/10 text-primary",
  DONE: "border-success/25 bg-success/10 text-success",
};

export const PRIORITY_COLOR: Record<string, string> = {
  low: "bg-muted-foreground",
  medium: "bg-warning",
  high: "bg-destructive",
};

export const PRIORITY_BADGE_STYLE: Record<string, string> = {
  low: "border-border/70 bg-muted/50 text-muted-foreground",
  medium: "border-warning/25 bg-warning/10 text-warning",
  high: "border-destructive/25 bg-destructive/10 text-destructive",
};
