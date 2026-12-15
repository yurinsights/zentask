"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type Props = {
  description: string;
  title?: string;
};

export function TicketDialog({ description, title }: Props) {
  const [openDialog, setOpenDialog] = useState(false);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="link"
            className="px-0"
            onClick={() => setOpenDialog(true)}
          >
            {title}
          </Button>
        </TooltipTrigger>
        <TooltipContent>Ver descrição</TooltipContent>
      </Tooltip>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="p-0 gap-0">
          <DialogHeader className="border-b py-5 px-6">
            <DialogTitle>Descrição do chamado</DialogTitle>
          </DialogHeader>
          <div className="p-6">
            <p>{description}</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
