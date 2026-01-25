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

function Dot({ color }: { color: string }) {
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} />;
}

export function getTicketColumns(): ColumnDef<TicketRow>[] {
  return [
    {
      accessorKey: "title",
      header: "Título",
    },
    {
      accessorKey: "description",
      header: "Descrição",
      cell: ({ row }) => (
        <TicketDialog description={row.original.description} />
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
      accessorKey: "createdAt",
      header: "Criado em",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
    },
  ];
}
