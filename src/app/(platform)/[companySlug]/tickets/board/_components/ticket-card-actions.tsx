"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { changeTicketStatus } from "@/modules/tickets/actions/change-ticket-status";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  CircleDashed,
  Clock,
  Ellipsis,
} from "lucide-react";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "DONE";

interface TicketCardActionsProps {
  canChangeStatus: boolean;
  status: string;
  ticket: { id: string; version: number };
  stopPropagation?: boolean;
}

const STATUS_OPTIONS: {
  label: string;
  value: TicketStatus;
  icon: typeof CircleDashed;
  iconClass: string;
}[] = [
  {
    label: "Em aberto",
    value: "OPEN",
    icon: CircleDashed,
    iconClass: "text-warning",
  },
  {
    label: "Em andamento",
    value: "IN_PROGRESS",
    icon: Clock,
    iconClass: "text-primary",
  },
  {
    label: "Finalizado",
    value: "DONE",
    icon: CheckCircle2,
    iconClass: "text-success",
  },
];

export const TicketCardActions = ({
  canChangeStatus,
  status,
  ticket,
  stopPropagation = false,
}: TicketCardActionsProps) => {
  const router = useRouter();

  if (!canChangeStatus) return null;

  const handleChangeStatus = async (newStatus: TicketStatus) => {
    const result = await changeTicketStatus({
      ticketId: ticket.id,
      version: ticket.version,
      newStatus,
    });

    if (!result || result.serverError || result.validationErrors) {
      toast.error(result?.serverError ?? "Erro ao alterar status");
      router.refresh();
      return;
    }

    toast.success("Status atualizado com sucesso!");
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          onClick={(e) => stopPropagation && e.stopPropagation()}
          size="icon-sm"
          variant="ghost"
          aria-label="Mover status do chamado"
          className="h-7 w-7 rounded-lg text-muted-foreground hover:bg-muted/80 hover:text-foreground"
        >
          <Ellipsis className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-44 rounded-xl border-border/80 p-1.5"
      >
        <DropdownMenuLabel className="px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Mover para
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {STATUS_OPTIONS.filter((option) => option.value !== status).map(
          (option) => {
            const OptionIcon = option.icon;
            return (
              <DropdownMenuItem
                key={option.value}
                className="cursor-pointer gap-2 rounded-lg text-xs font-medium"
                onClick={(e) => {
                  e.stopPropagation();
                  handleChangeStatus(option.value);
                }}
              >
                <OptionIcon className={`h-3.5 w-3.5 ${option.iconClass}`} />
                {option.label}
              </DropdownMenuItem>
            );
          },
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
