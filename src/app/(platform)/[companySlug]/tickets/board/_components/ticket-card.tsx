"use client";

import {
  Building2,
  CheckCircle2,
  CircleDashed,
  Clock,
  Inbox,
  User,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { loadBoardColumn } from "@/modules/tickets/actions/load-board-column";
import type { TicketStatus } from "@/modules/tickets/rules/status";
import { cn } from "@/lib/utils";
import { TicketCardActions } from "./ticket-card-actions";

type Column = Awaited<ReturnType<typeof loadBoardColumn>>;

const STATUS_META: Record<
  string,
  {
    label: string;
    subtitle: string;
    icon: typeof CircleDashed;
    iconClass: string;
    columnBg: string;
    markClass: string;
    barClass: string;
  }
> = {
  OPEN: {
    label: "Em aberto",
    subtitle: "Aguardando triagem",
    icon: CircleDashed,
    iconClass: "text-warning",
    columnBg:
      "bg-linear-180 from-warning/5 via-muted/35 to-muted/20 dark:from-warning/9 dark:via-muted/25 dark:to-muted/15",
    markClass:
      "text-warning before:bg-warning/15 after:border-warning/25 after:bg-warning/10",
    barClass: "bg-warning",
  },
  IN_PROGRESS: {
    label: "Em andamento",
    subtitle: "Em atendimento",
    icon: Clock,
    iconClass: "text-primary",
    columnBg:
      "bg-linear-180 from-primary/5 via-muted/35 to-muted/20 dark:from-primary/10 dark:via-muted/25 dark:to-muted/15",
    markClass:
      "text-primary before:bg-primary/15 after:border-primary/25 after:bg-primary/10",
    barClass: "bg-primary",
  },
  DONE: {
    label: "Finalizado",
    subtitle: "Concluídos recentemente",
    icon: CheckCircle2,
    iconClass: "text-success",
    columnBg:
      "bg-linear-180 from-success/5 via-muted/35 to-muted/20 dark:from-success/9 dark:via-muted/25 dark:to-muted/15",
    markClass:
      "text-success before:bg-success/15 after:border-success/25 after:bg-success/10",
    barClass: "bg-success",
  },
};

const PRIORITY_META: Record<
  string,
  { label: string; dotClass: string; badgeClass: string }
> = {
  high: {
    label: "Alta",
    dotClass: "bg-destructive",
    badgeClass: "border-destructive/30 bg-destructive/10 text-foreground",
  },
  medium: {
    label: "Média",
    dotClass: "bg-warning",
    badgeClass: "border-warning/30 bg-warning/10 text-foreground",
  },
  low: {
    label: "Baixa",
    dotClass: "bg-muted-foreground",
    badgeClass: "border-border/80 bg-muted/60 text-muted-foreground",
  },
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function TicketsCard({
  status,
  column,
}: {
  status: TicketStatus;
  column: Column;
}) {
  const [extra, setExtra] = useState<Column | null>(null);
  const [loading, startTransition] = useTransition();
  const tickets = [...column.tickets, ...(extra?.tickets ?? [])];
  const { total, next } = extra ?? column;

  function loadMore() {
    if (!next) return;
    startTransition(async () => {
      try {
        const result = await loadBoardColumn(status, next);
        const seen = new Set(tickets.map(ticket => ticket.id));
        setExtra({
          ...result,
          tickets: [...(extra?.tickets ?? []), ...result.tickets.filter(ticket => !seen.has(ticket.id))],
        });
      } catch {
        toast.error("Não foi possível carregar os chamados. Tente novamente.");
      }
    });
  }
  const meta = STATUS_META[status] ?? STATUS_META.DONE;
  const StatusIcon = meta.icon;

  return (
    <section
      aria-label={meta.label}
      className={cn(
        "flex min-h-[420px] flex-col overflow-hidden rounded-[22px] border border-border/85 shadow-[0_2px_3px_color-mix(in_oklab,var(--foreground)_3%,transparent),0_10px_24px_-14px_color-mix(in_oklab,var(--foreground)_9%,transparent)] md:max-h-[calc(100dvh-16rem)]",
        meta.columnBg,
      )}
    >
      {/* Column Header */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border/70 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              "relative isolate inline-grid size-7.5 shrink-0 place-items-center before:absolute before:inset-0 before:-z-10 before:-translate-x-0.5 before:-translate-y-0.5 before:-rotate-10 before:rounded-lg before:content-[''] after:absolute after:inset-0 after:-z-10 after:rounded-lg after:border after:content-['']",
              meta.markClass,
            )}
            aria-hidden="true"
          >
            <StatusIcon className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-semibold tracking-[-0.02em] text-foreground">
              {meta.label}
            </h2>
            <p className="truncate text-[11px] text-muted-foreground">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <span className="inline-flex min-w-7 items-center justify-center rounded-full border border-border/80 bg-card px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-foreground shadow-2xs">
          <span aria-live="polite">{tickets.length} de {total}</span>
        </span>
      </header>

      {/* Tickets Stack */}
      <div className="flex flex-1 flex-col gap-2.5 p-3 md:overflow-y-auto [scrollbar-width:thin]">
        {tickets.length > 0 ? (
          tickets.map((ticket) => {
            const priorityKey = ticket.priority?.toLowerCase() ?? "";
            const priorityMeta = PRIORITY_META[priorityKey];

            return (
              <Dialog key={ticket.id}>
                <DialogTrigger asChild>
                  <article className="group flex cursor-pointer flex-col gap-3 rounded-2xl border border-border/85 bg-card p-4 text-left shadow-[0_1px_2px_color-mix(in_oklab,var(--foreground)_3%,transparent),0_6px_16px_-10px_color-mix(in_oklab,var(--foreground)_9%,transparent)] transition-[border-color,box-shadow] duration-150 hover:border-primary/40 hover:shadow-[0_2px_6px_color-mix(in_oklab,var(--foreground)_4%,transparent),0_10px_22px_-12px_color-mix(in_oklab,var(--foreground)_13%,transparent)] active:scale-[0.99]">
                    {/* Top row: ticket code + priority pill + compact menu */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold tracking-tight tabular-nums text-muted-foreground">
                          {ticket.ticketNumber ?? "—"}
                        </span>
                        {priorityMeta && (
                          <Badge
                            variant="outline"
                            className={cn(
                              "h-5 gap-1.5 rounded-full px-2 text-[10.5px] font-semibold",
                              priorityMeta.badgeClass,
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                priorityMeta.dotClass,
                              )}
                            />
                            {priorityMeta.label}
                          </Badge>
                        )}
                      </div>

                      <TicketCardActions
                        canChangeStatus={ticket.canChangeStatus}
                        status={status}
                        ticket={ticket}
                        stopPropagation={true}
                      />
                    </div>

                    {/* Title + Sector */}
                    <div className="space-y-2">
                      <h3 className="line-clamp-2 text-[14px] font-semibold leading-snug tracking-[-0.015em] text-foreground transition-colors group-hover:text-primary">
                        {ticket.title}
                      </h3>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border/75 bg-muted/45 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                        <Building2 className="h-3 w-3 opacity-75" />
                        {ticket.sector.name}
                      </span>
                    </div>

                    {/* Footer: creator + assignees */}
                    <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                      <span className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] text-muted-foreground">
                        <User className="h-3 w-3 shrink-0 opacity-70" />
                        <span className="truncate">{ticket.createdBy.name}</span>
                      </span>

                      {ticket.assignments.length > 0 ? (
                        <div className="flex shrink-0 items-center -space-x-1.5">
                          {ticket.assignments.slice(0, 3).map((a, idx) => (
                            <Avatar
                              key={`${a.user.name}-${idx}`}
                              className="h-6 w-6 ring-2 ring-card"
                              title={a.user.name}
                            >
                              <AvatarFallback className="bg-primary/12 text-[10px] font-semibold text-primary">
                                {getInitials(a.user.name)}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                          {ticket.assignments.length > 3 && (
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted font-mono text-[10px] font-semibold text-muted-foreground ring-2 ring-card">
                              +{ticket.assignments.length - 3}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="shrink-0 rounded-full border border-dashed border-border/80 px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground/80">
                          Sem responsável
                        </span>
                      )}
                    </div>
                  </article>
                </DialogTrigger>

                <DialogContent className="gap-5 rounded-[22px] border-border/80 p-6 sm:max-w-lg">
                  <DialogHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pr-6">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                          {ticket.ticketNumber ?? "Sem número"}
                        </span>
                        <Badge
                          variant="outline"
                          className="h-5.5 gap-1.5 rounded-full border-border/80 bg-muted/45 px-2.5 text-[11px] font-medium text-foreground"
                        >
                          <StatusIcon
                            className={cn("h-3 w-3", meta.iconClass)}
                          />
                          {meta.label}
                        </Badge>
                        {priorityMeta && (
                          <Badge
                            variant="outline"
                            className={cn(
                              "h-5.5 gap-1.5 rounded-full px-2.5 text-[11px] font-semibold",
                              priorityMeta.badgeClass,
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                priorityMeta.dotClass,
                              )}
                            />
                            {priorityMeta.label}
                          </Badge>
                        )}
                      </div>
                      <DialogTitle className="font-display text-lg font-semibold leading-snug tracking-[-0.025em]">
                        {ticket.title}
                      </DialogTitle>
                    </div>
                    <TicketCardActions
                      canChangeStatus={ticket.canChangeStatus}
                      status={status}
                      ticket={ticket}
                    />
                  </DialogHeader>

                  <div className="rounded-2xl border border-border/75 bg-muted/30 p-4 text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                    {ticket.description}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
                    <div className="space-y-1 rounded-xl border border-border/75 bg-muted/25 p-3">
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                        <Building2 className="h-3 w-3" /> Setor
                      </span>
                      <p className="font-semibold text-foreground">
                        {ticket.sector.name}
                      </p>
                    </div>
                    <div className="space-y-1 rounded-xl border border-border/75 bg-muted/25 p-3">
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                        <User className="h-3 w-3" /> Solicitante
                      </span>
                      <p className="font-semibold text-foreground">
                        {ticket.createdBy.name}
                      </p>
                    </div>
                    <div className="space-y-1 rounded-xl border border-border/75 bg-muted/25 p-3">
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                        <Users className="h-3 w-3" /> Responsáveis
                      </span>
                      <p className="font-semibold text-foreground">
                        {ticket.assignments.map((a) => a.user.name).join(", ") ||
                          "Nenhum"}
                      </p>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            );
          })
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border/75 bg-card/40 px-4 py-12 text-center">
            <span className="inline-flex size-9 items-center justify-center rounded-xl border border-border/80 bg-card text-muted-foreground">
              <Inbox className="size-4" />
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              Nenhum chamado nesta coluna
            </span>
          </div>
        )}
        {next && (
          <Button type="button" variant="outline" disabled={loading} className="shrink-0"
            aria-label={`Carregar mais chamados · ${meta.label}`} onClick={loadMore}>
            {loading ? "Carregando…" : "Carregar mais"}
          </Button>
        )}
      </div>
    </section>
  );
}
