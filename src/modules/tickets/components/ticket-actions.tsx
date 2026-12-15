"use client";

import { runMutation } from "@/utils/mutation";

import { assignTicket } from "../actions/assign-ticket";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { EllipsisVertical } from "lucide-react";
import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface Technician {
  id: string;
  name: string;
  jobrole?: {
    id: string;
    name: string;
  };
}

interface Props {
  ticketId: string;
  version: number;
  assignedIds: string[];
  technicians: Technician[];
}

export function TicketActionsDropdown({
  ticketId,
  technicians,
  version,
  assignedIds,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selectedTechnicians, setSelectedTechnicians] = useState<string[]>([]);
  const [isAssigning, startTransition] = useTransition();

  const toggleTechnician = (id: string) => {
    setSelectedTechnicians((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  };

  const handleAssign = () => {
    if (selectedTechnicians.length === 0) return;

    startTransition(async () => {
      const error = await runMutation(() => assignTicket({
        ticketId,
        version,
        userIds: selectedTechnicians,
      }));

      if (error) {
        toast.error(error);
        router.refresh();
        return;
      }
      toast.success("Chamado atribuído com sucesso!");
      setSelectedTechnicians([]);
      setOpen(false);
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon-sm" disabled={isAssigning} aria-label="Alterar responsáveis">
            <EllipsisVertical />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={() => {
                setSelectedTechnicians(
                  technicians
                    .filter((t) => assignedIds.includes(t.id))
                    .map((t) => t.id),
                );
                setOpen(true);
              }}
            >
              Atribuir chamado
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Atribuir técnicos</DialogTitle>
          <DialogDescription>
            {technicians.length
              ? "Selecione todos os responsáveis. Quem ficar desmarcado será removido."
              : "Não há técnicos disponíveis. Peça à administração para cadastrar ou habilitar um técnico."}
          </DialogDescription>

          <div className="mt-4 space-y-2">
            {technicians.map((tech) => {
              const checked = selectedTechnicians.includes(tech.id);

              return (
                <div key={tech.id} className="p-4 rounded-md border">
                  <label
                    className={`flex items-center gap-3  cursor-pointer transition
                    `}
                  >
                    <Checkbox
                      disabled={isAssigning}
                      checked={checked}
                      onCheckedChange={() => toggleTechnician(tech.id)}
                    />
                    <div className="grid">
                      <span className="text-md font-medium">{tech.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {tech.jobrole?.name ?? "Sem cargo"}
                      </span>
                    </div>
                  </label>
                </div>
              );
            })}
          </div>

          {technicians.length > 0 && <Button
            onClick={handleAssign}
            disabled={selectedTechnicians.length === 0 || isAssigning}
            className="mt-4 w-full"
          >
            {isAssigning ? "Atribuindo..." : "Confirmar atribuição"}
          </Button>}
        </DialogContent>
      </Dialog>
    </>
  );
}
