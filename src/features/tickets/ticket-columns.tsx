import { ColumnDef } from "@tanstack/react-table";
import { TicketRow } from "../types/ticket-row";
import { Badge } from "@/components/ui/badge";
import {
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
  STATUS_COLOR,
  PRIORITY_COLOR,
} from "./labels";
import { TicketDialog } from "./ticket-dialog";
import { ServerUser } from "@/types/server-user";
import { TicketActionsDropdown } from "./_components/actions";

export interface Technician {
  id: string;
  name: string;
}

function Dot({ color }: { color: string }) {
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} />;
}

export function getTicketColumns(
  currentUser: ServerUser,
  technicians: Technician[],
) {
  const columns: ColumnDef<TicketRow>[] = [
    {
      accessorKey: "ticketNumber",
      header: "N° do Ticket",
    },
    {
      accessorKey: "title",
      header: "Título",
      cell: ({ row }) => (
        <TicketDialog
          title={row.original.title}
          description={row.original.description}
        />
      ),
    },

    {
      accessorKey: "status",
      header: "Status",
      cell: ({ getValue }) => {
        const value = getValue<string>();
        const label = TICKET_STATUS_LABELS[value] ?? value;
        const color = STATUS_COLOR[value] ?? "bg-gray-400";

        return (
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              <Dot color={color} />
              {label}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "priority",
      header: "Prioridade",
      cell: ({ getValue }) => {
        const value = getValue<string>();
        const label = TICKET_PRIORITY_LABELS[value] ?? value;
        const color = PRIORITY_COLOR[value] ?? "bg-gray-400";

        return (
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              <Dot color={color} />
              {label}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "sector",
      header: "Setor",
    },
    {
      accessorKey: "createdBy",
      header: "Criado por",
    },
    {
      accessorKey: "assignedTo",
      header: "Atendido por",
      cell: ({ row }) => row.original.assignedTo ?? "-",
    },
    {
      accessorKey: "createdAt",
      header: "Criado em",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
    },
    {
      accessorKey: "finishedAt",
      header: "Finalizado em",
      cell: ({ row }) =>
        row.original.finishedAt
          ? new Date(row.original.finishedAt).toLocaleDateString()
          : "-",
    },
  ];

  if (currentUser.permissions.includes("ticket:assign")) {
    columns.push({
      id: "actions",
      header: "Ações",
      cell: ({ row }) => (
        <TicketActionsDropdown
          ticketId={row.original.id}
          technicians={technicians}
        />
      ),
    });
  }
  return columns;
}
