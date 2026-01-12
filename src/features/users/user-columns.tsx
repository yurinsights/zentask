import { ColumnDef } from "@tanstack/react-table";
import type { ServerUser } from "@/types/server-user";
import { UserRow } from "../types/user-row";
import { UserActions } from "./user-actions-dialog";

export function getUserColumns(currentUser: ServerUser): ColumnDef<UserRow>[] {
  const columns: ColumnDef<UserRow>[] = [
    {
      accessorKey: "name",
      header: "Nome",
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "role",
      header: "Nível de acesso",
    },
    {
      accessorKey: "jobRole",
      header: "Cargo",
    },
    {
      accessorKey: "sector",
      header: "Setor",
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ getValue }) => {
        const isActive = getValue<boolean>();

        return isActive ? "Ativado" : "Inativado";
      },
    },
    {
      accessorKey: "ticketsCount",
      header: "Qtd. Tickets"
    },
    {
      accessorKey: "assignmentsCount",
      header: "Qtd. Atribuições"
    }
  ];

  if (currentUser.permissions.includes("user:manage")) {
    columns.push({
      id: "actions",
      header: "Ações",
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <UserActions user={row.original} />
        </div>
      ),
    });
  }

  return columns;
}
