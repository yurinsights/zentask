"use client";

import { Card, CardContent, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { TicketCardActions } from "./ticket-card-actions";
import { Badge } from "@/components/ui/badge";

interface TicketCardProps {
  id: string;
  title: string;
  description: string;
  ticketNumber: string | null;
  company: { name: string };
  sector: { name: string };
  createdBy: { name: string };
  assignments: { user: { name: string } }[];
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
  return (
    <Card className="pt-0">
      <div className="bg-primary px-4 py-2 rounded-t-md">
        <div className="bg-muted/25 flex items-center w-fit gap-2 px-2.5 py-1 rounded-full">
          <Badge className="bg-muted/80 p-1 rounded-full">
            <span
              className={`inline-block w-3 h-3 rounded-full ${
                status === "OPEN"
                  ? "bg-green-500"
                  : status === "IN_PROGRESS"
                    ? "bg-yellow-500"
                    : "bg-primary"
              }`}
            />
          </Badge>
          <CardTitle>
            {status === "OPEN"
              ? "Em aberto"
              : status === "IN_PROGRESS"
                ? "Em andamento"
                : "Finalizado"}
          </CardTitle>
          <Badge
            variant={"secondary"}
            className="text-xs w-2 h-2 p-3 rounded-full"
          >
            {tickets.length}
          </Badge>
        </div>
      </div>
      <CardContent className="space-y-2 sm:px-4">
        {tickets.length > 0 ? (
          tickets.map((ticket) => (
            <Dialog key={ticket.id}>
              <DialogTrigger asChild>
                <div className="p-3 border rounded-md transition-all hover:bg-muted-foreground/10 cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="grid gap-0.5">
                      <p className="text-xs text-muted-foreground">
                        #{ticket.ticketNumber}
                      </p>
                      <h3 className="font-medium">{ticket.title}</h3>
                    </div>
                    <TicketCardActions
                      canChangeStatus={canChangeStatus}
                      status={status}
                      ticket={ticket}
                      stopPropagation={true}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {ticket.sector.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Criado por {ticket.createdBy.name}
                  </p>
                  <p className="text-xs text-primary mt-1">
                    Atendido por{" "}
                    {ticket.assignments.map((a) => a.user.name).join(", ") ||
                      "Nenhum"}
                  </p>
                </div>
              </DialogTrigger>

              <DialogContent>
                <DialogHeader className="flex flex-row items-center justify-between">
                  <div className="grid gap-2">
                    <span className="text-xs text-muted-foreground">
                      Chamado #{ticket.ticketNumber}
                    </span>
                    <DialogTitle>{ticket.title}</DialogTitle>
                  </div>
                  <TicketCardActions
                    canChangeStatus={canChangeStatus}
                    status={status}
                    ticket={ticket}
                  />
                </DialogHeader>
                <Textarea
                  value={ticket.description}
                  readOnly
                  className="h-20 pt-4 resize-none"
                />
                <div className="flex flex-row items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Criado por {ticket.createdBy.name}
                  </p>
                  <p className="text-xs text-primary">
                    Atendido por{" "}
                    {ticket.assignments.map((a) => a.user.name).join(", ") ||
                      "Nenhum"}
                  </p>
                </div>
              </DialogContent>
            </Dialog>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">Nenhum chamado</p>
        )}
      </CardContent>
    </Card>
  );
}
