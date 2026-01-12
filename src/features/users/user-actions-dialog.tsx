"use client";

import { useState } from "react";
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
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { EllipsisVertical } from "lucide-react";
import { toast } from "sonner";
import type { UserRow } from "../types/user-row";
import { UpdateCollaboratorForm } from "./_components/update-form";

type Props = {
  user: UserRow;
  roles: {id: string, name: string}[],
  jobRoles: {id: string, name: string}[],
  sectors: {id: string, name: string}[]
};

export function UserActions({ user, jobRoles, roles, sectors }: Props) {
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  function handleDeactivate() {
    toast.success("Usuário inativado");
    setOpenDelete(false);
  }

  function handleDelete() {
    toast.success("Usuário excluído");
    setOpenDelete(false);
  }

  return (
    <>
      <Button size="icon" variant="outline" onClick={() => setOpenEdit(true)}>
        <EllipsisVertical />
      </Button>

      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Usuário</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-md border p-3 text-sm">
              <strong>{user.name}</strong>
              <div className="text-muted-foreground">{user.email}</div>
            </div>

            <UpdateCollaboratorForm
              user={user}
              roles={roles}
              jobRoles={jobRoles}
              sectors={sectors}
              onSuccess={() => setOpenEdit(false)}
            />

            <div className="flex justify-between gap-2">
              <Button variant="outline" onClick={() => setOpenDelete(true)}>
                Mais ações
              </Button>
            </div>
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

            <AlertDialogAction onClick={handleDeactivate}>
              Inativar
            </AlertDialogAction>

            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={handleDelete}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
