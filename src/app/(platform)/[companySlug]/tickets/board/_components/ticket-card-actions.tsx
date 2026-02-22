"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { changeTicketStatus } from "@/actions/tickets/change-ticket-status";
import { toast } from "sonner";

interface TicketCardActionsProps {
  canChangeStatus: boolean;
  status: string;
  ticket: { id: string };
}

export const TicketCardActions = ({
  canChangeStatus,
  status,
  ticket,
}: TicketCardActionsProps) => {
  const router = useRouter();

  if (!canChangeStatus) return null;

  const handleStart = async () => {
    try {
      await changeTicketStatus(ticket.id, "IN_PROGRESS");
      toast.success("Alteração de status realizada com sucesso!");
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleFinish = async () => {
    try {
      await changeTicketStatus(ticket.id, "DONE");
      toast.success("Finalização de ticket realizada com sucesso!");
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex gap-2 mt-4">
      {status === "OPEN" && (
        <Button size="sm" onClick={handleStart}>
          Iniciar
        </Button>
      )}

      {status === "IN_PROGRESS" && (
        <Button size="sm" variant="destructive" onClick={handleFinish}>
          Finalizar
        </Button>
      )}
    </div>
  );
};
