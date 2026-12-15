import { ColumnDef } from "@tanstack/react-table";
import { TicketRow } from "../types/ticket-row";
import { Badge } from "@/components/ui/badge";
import {
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
  STATUS_COLOR,
  STATUS_BADGE_STYLE,
  PRIORITY_COLOR,
  PRIORITY_BADGE_STYLE,
} from "../constants/labels";
import { TicketDialog } from "./ticket-dialog";
import { ServerUser } from "@/types/server-user";
import { TicketActionsDropdown } from "./ticket-actions";

export interface Technician {
  id: string;
  name: string;
}

function Dot({ color }: { color: string }) {
  return <span className={`inline-block h-1.5 w-1.5 rounded-full ${color}`} />;
}

export function getTicketColumns(
  currentUser: ServerUser,
  technicians: Technician[],
) {
  const columns: ColumnDef<TicketRow>[] = [
    {
      accessorKey: "ticketNumber",
      header: "N° do Ticket",
      cell: ({ getValue }) => (
        <span className="font-mono text-xs font-medium tabular-nums text-muted-foreground">
          {getValue<string>() ?? "—"}
        </span>
      ),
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
        const color = STATUS_COLOR[value] ?? "bg-muted-foreground";
        const badgeStyle =
          STATUS_BADGE_STYLE[value] ??
          "border-border/70 bg-muted/50 text-muted-foreground";

        return (
          <Badge
            variant="outline"
            className={`gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium ${badgeStyle}`}
          >
            <Dot color={color} />
            {label}
          </Badge>
        );
      },
    },
    {
      accessorKey: "priority",
      header: "Prioridade",
      cell: ({ getValue }) => {
        const value = getValue<string>();
        const label = TICKET_PRIORITY_LABELS[value] ?? value;
        const color = PRIORITY_COLOR[value] ?? "bg-muted-foreground";
        const badgeStyle =
          PRIORITY_BADGE_STYLE[value] ??
          "border-border/70 bg-muted/50 text-muted-foreground";

        return (
          <Badge
            variant="outline"
            className={`gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium ${badgeStyle}`}
          >
            <Dot color={color} />
            {label}
          </Badge>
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
      cell: ({ row }) => row.original.status === "DONE" ? null : (
        <TicketActionsDropdown
          key={`${row.original.id}-${row.original.version}`}
          version={row.original.version}
          assignedIds={row.original.assignedIds}
          ticketId={row.original.id}
          technicians={technicians}
        />
      ),
    });
  }
  return columns;
}
