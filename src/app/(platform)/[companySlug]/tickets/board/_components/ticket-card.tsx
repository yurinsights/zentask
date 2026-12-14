"use client";

import {
  Building2,
  CheckCircle2,
  CircleDashed,
  Clock,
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
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { TicketCardActions } from "./ticket-card-actions";

interface TicketCardProps {
  id: string;
  title: string;
  description: string;
  priority?: string | null;
  ticketNumber: string | null;
  company: { name: string };
  sector: { name: string };
  createdBy: { name: string };
  assignments: { user: { name: string } }[];
}

const STATUS_META: Record<
  string,
  {
    label: string;
    icon: typeof CircleDashed;
    iconClass: string;
  }
> = {
  OPEN: {
    label: "Em aberto",
    icon: CircleDashed,
    iconClass: "text-warning",
  },
  IN_PROGRESS: {
    label: "Em andamento",
    icon: Clock,
    iconClass: "text-primary",
  },
  DONE: {
    label: "Finalizado",
    icon: CheckCircle2,
    iconClass: "text-success",
  },
};

const PRIORITY_META: Record<string, { label: string; className: string }> = {
  high: {
    label: "Alta",
    className: "bg-destructive/10 text-foreground border-destructive/30",
  },
  medium: {
    label: "Média",
    className: "bg-warning/10 text-foreground border-warning/30",
  },
  low: {
    label: "Baixa",
    className: "bg-muted text-muted-foreground border-border/70",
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
  tickets,
  canChangeStatus,
}: {
  status: string;
  canChangeStatus: boolean;
  tickets: TicketCardProps[];
}) {
  const meta = STATUS_META[status] ?? STATUS_META.DONE;
  const StatusIcon = meta.icon;

  return (
    <section
      aria-label={meta.label}
      className="flex min-h-[380px] flex-col gap-2.5 rounded-[20px] border border-border/80 bg-muted/35 p-3.5 md:max-h-[calc(100dvh-13rem)]"
    >
      {/* Clean Linear-style Column Header */}
      <header className="flex shrink-0 items-center justify-between px-1.5 py-1">
        <div className="flex items-center gap-2">
          <StatusIcon className={cn("h-4 w-4 shrink-0", meta.iconClass)} />
          <h2 className="text-sm font-medium tracking-tight text-foreground">
            {meta.label}
          </h2>
        </div>
        <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
          {tickets.length}
        </span>
      </header>

      {/* Tickets Stack */}
      <div className="flex flex-1 flex-col gap-2 md:overflow-y-auto md:pr-0.5">
        {tickets.length > 0 ? (
          tickets.map((ticket) => {
            const priorityKey = ticket.priority?.toLowerCase() ?? "";
            const priorityMeta = PRIORITY_META[priorityKey];

            return (
              <Dialog key={ticket.id}>
                <DialogTrigger asChild>
                  <article className="group flex flex-col gap-2.5 rounded-xl border border-border/80 bg-card p-3.5 text-left shadow-2xs transition-[border-color,background-color] duration-150 hover:border-primary/35 hover:bg-card active:scale-[0.99] cursor-pointer">
                    {/* Top row: ticket number + priority + actions */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                          #{ticket.ticketNumber ?? "—"}
                        </span>
                        {priorityMeta && (
                          <Badge
                            variant="outline"
                            className={cn(
                              "h-4.5 rounded px-1.5 text-[10px] font-medium",
                              priorityMeta.className,
                            )}
                          >
                            {priorityMeta.label}
                          </Badge>
                        )}
                      </div>

                      <TicketCardActions
                        canChangeStatus={canChangeStatus}
                        status={status}
                        ticket={ticket}
                        stopPropagation={true}
                      />
                    </div>

                    {/* Title + Sector */}
                    <div className="space-y-1.5">
                      <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                        {ticket.title}
                      </h3>
                      <Badge
                        variant="secondary"
                        className="h-5 gap-1 rounded-md px-1.5 text-[11px] font-normal text-muted-foreground"
                      >
                        <Building2 className="h-3 w-3 opacity-70" />
                        {ticket.sector.name}
                      </Badge>
                    </div>

                    {/* Footer: creator + assignees */}
                    <div className="flex items-center justify-between gap-2 border-t border-border/40 pt-2.5">
                      <span className="truncate text-[11px] text-muted-foreground">
                        {ticket.createdBy.name}
                      </span>

                      {ticket.assignments.length > 0 ? (
                        <div className="flex items-center -space-x-1.5">
                          {ticket.assignments.slice(0, 3).map((a, idx) => (
                            <Avatar
                              key={`${a.user.name}-${idx}`}
                              className="h-5 w-5 border border-card"
                              title={a.user.name}
                            >
                              <AvatarFallback className="bg-muted text-[9px] font-medium text-foreground">
                                {getInitials(a.user.name)}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                          {ticket.assignments.length > 3 && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-card bg-muted text-[9px] font-medium text-muted-foreground">
                              +{ticket.assignments.length - 3}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-muted-foreground/70">
                          Sem responsável
                        </span>
                      )}
                    </div>
                  </article>
                </DialogTrigger>

                <DialogContent className="gap-4 border-border/70 sm:max-w-lg">
                  <DialogHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pr-6">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-medium tabular-nums text-muted-foreground">
                          Chamado #{ticket.ticketNumber ?? "—"}
                        </span>
                        <Badge
                          variant="secondary"
                          className="h-5 gap-1 rounded-md px-1.5 text-[11px] font-normal"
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
                              "h-5 rounded-md px-1.5 text-[11px] font-medium",
                              priorityMeta.className,
                            )}
                          >
                            {priorityMeta.label}
                          </Badge>
                        )}
                      </div>
                      <DialogTitle className="text-base font-semibold leading-snug tracking-tight">
                        {ticket.title}
                      </DialogTitle>
                    </div>
                    <TicketCardActions
                      canChangeStatus={canChangeStatus}
                      status={status}
                      ticket={ticket}
                    />
                  </DialogHeader>

                  <div className="rounded-lg border border-border/60 bg-muted/30 p-3.5 text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                    {ticket.description}
                  </div>

                  <Separator className="bg-border/60" />

                  <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
                    <div className="space-y-0.5">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Building2 className="h-3 w-3" /> Setor
                      </span>
                      <p className="font-medium text-foreground">
                        {ticket.sector.name}
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <User className="h-3 w-3" /> Solicitante
                      </span>
                      <p className="font-medium text-foreground">
                        {ticket.createdBy.name}
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Users className="h-3 w-3" /> Responsáveis
                      </span>
                      <p className="font-medium text-foreground">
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
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/60 px-4 py-12 text-center text-xs text-muted-foreground">
            Nenhum chamado nesta coluna
          </div>
        )}
      </div>
    </section>
  );
}
