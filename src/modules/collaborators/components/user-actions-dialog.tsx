"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAction } from "next-safe-action/hooks";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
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
import { deactivateCollaborator } from "../actions/deactivate-collaborator";

type Props = {
  user: UserRow;
  roles: { id: string; name: string }[];
  jobRoles: { id: string; name: string }[];
  sectors: { id: string; name: string }[];
};

export function UserActions({ user, jobRoles, roles, sectors }: Props) {
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  const { execute, isExecuting } = useAction(deactivateCollaborator, {
    onSuccess() {
      toast.success("Usuário inativado");
      setOpenDelete(false);
    },
    onError({ error }) {
      toast.error(error.serverError ?? error.validationErrors?._errors?.[0] ?? "Erro ao inativar usuário");
    },
  });

  function handleDeactivate() {
    execute({ id: user.id });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size={"icon"} variant={"outline"}>
            <EllipsisVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Ações</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setOpenEdit(true)}>
            Editar
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOpenDelete(true)}>
            Excluir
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

      <AlertDialog open={openDelete} onOpenChange={setOpenDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ação irreversível</AlertDialogTitle>
            <AlertDialogDescription>
              O que deseja fazer com <strong>{user.name}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>Cancelar</AlertDialogCancel>

            <AlertDialogAction
              onClick={handleDeactivate}
              disabled={isExecuting}
            >
              Desativar Usuário
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
