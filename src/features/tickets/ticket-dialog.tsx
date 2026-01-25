"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

type Props = {
  description: string;
};

export function TicketDialog({ description }: Props) {
  const [openDialog, setOpenDialog] = useState(false);

  return (
    <>
      <Button variant="link" className="p-0" onClick={() => setOpenDialog(true)}>Ver descrição</Button>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="p-0 gap-0">
          <DialogHeader className="border-b py-5 px-6">
            <DialogTitle>Editar Usuário</DialogTitle>
          </DialogHeader>
          <div className="p-6">
            <p>{description}</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
