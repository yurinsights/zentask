"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { changeTicketStatus } from "@/actions/tickets/change-ticket-status";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { EllipsisVertical } from "lucide-react";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "DONE";

interface TicketCardActionsProps {
  canChangeStatus: boolean;
  status: string;
  ticket: { id: string };
  stopPropagation?: boolean;
}

export const TicketCardActions = ({
  canChangeStatus,
  status,
  ticket,
  stopPropagation = false,
}: TicketCardActionsProps & { stopPropagation?: boolean }) => {
  const router = useRouter();

  if (!canChangeStatus) return null;

  const handleChangeStatus = async (newStatus: TicketStatus) => {
    try {
      await changeTicketStatus(ticket.id, newStatus);
      toast.success("Alteração de status realizada com sucesso!");
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("Erro ao alterar status do ticket");
    }
  };

  const statusOptions: { label: string; value: TicketStatus }[] = [
    { label: "Aberto", value: "OPEN" },
    { label: "Em andamento", value: "IN_PROGRESS" },
    { label: "Finalizado", value: "DONE" },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          onClick={(e) => stopPropagation && e.stopPropagation()}
          size="icon"
          variant="outline"
        >
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {statusOptions
          .filter((option) => option.value !== status)
          .map((option) => (
            <DropdownMenuItem
              key={option.value}
              onClick={(e) => {
                e.stopPropagation();
                handleChangeStatus(option.value);
              }}
            >
              {option.label}
            </DropdownMenuItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
