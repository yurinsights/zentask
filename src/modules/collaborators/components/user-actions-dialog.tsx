"use client";

import { runMutation } from "@/utils/mutation";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { EllipsisVertical } from "lucide-react";
import { toast } from "sonner";
import type { UserRow } from "../types/user-row";
import { UpdateCollaboratorForm } from "./update-form";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deactivateCollaborator, reactivateCollaborator } from "../actions/deactivate-collaborator";

type Props = {
  user: UserRow;
  roles: { id: string; name: string }[];
  jobRoles: { id: string; name: string }[];
  sectors: { id: string; name: string }[];
};

export function UserActions({ user, jobRoles, roles, sectors }: Props) {
  const [openEdit, setOpenEdit] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);

  const action = user.isActive ? deactivateCollaborator : reactivateCollaborator;
  const label = user.isActive ? "Desativar" : "Reativar";
  const [isExecuting, startTransition] = useTransition();

  function handleAccessChange() {
    startTransition(async () => {
      const error = await runMutation(() => action({ id: user.id }));
      if (error) {
        toast.error(error);
        return;
      }
      toast.success(user.isActive ? "Usuário desativado" : "Usuário reativado");
      setAccessOpen(false);
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="outline" disabled={isExecuting} aria-label={"Ações de " + user.name}>
            <EllipsisVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Ações</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setOpenEdit(true)}>
            Editar
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setAccessOpen(true)}>
            {label}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogContent className="p-0 gap-0">
          <DialogHeader className="border-b py-5 px-6">
            <DialogTitle>Editar Usuário</DialogTitle>
          </DialogHeader>

          <div className="p-6 pt-4.5">
            <UpdateCollaboratorForm
              user={user}
              roles={roles}
              jobRoles={jobRoles}
              sectors={sectors}
              onSuccess={() => setOpenEdit(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={accessOpen} onOpenChange={isExecuting ? undefined : setAccessOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{label} usuário?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{user.name}</strong>{" "}
              {user.isActive ? "perderá o acesso à empresa." : "poderá entrar novamente com as permissões atuais."}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel disabled={isExecuting}>Cancelar</AlertDialogCancel>

            <Button
              variant={user.isActive ? "destructive" : "default"}
              onClick={handleAccessChange}
              disabled={isExecuting}
            >
              {isExecuting ? "Salvando…" : label}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
