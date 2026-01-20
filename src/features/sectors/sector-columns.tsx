import { ColumnDef } from "@tanstack/react-table";
import type { ServerUser } from "@/types/server-user";
import { SectorRow } from "../types/sector-row";

export function getSectorColumns(
  currentUser: ServerUser
): ColumnDef<SectorRow>[] {
  const isManager = currentUser.permissions.includes("user:manage");
  const managerColumns: ColumnDef<SectorRow>[] = [
    {
      accessorKey: "name",
      header: "Nome",
    },
    {
      accessorKey: "usersCount",
      header: "Qtd. Usuários",
    },
    {
      accessorKey: "ticketsCount",
      header: "Qtd. Tickets",
    },
    {
      accessorKey: "createdAt",
      header: "Criado em",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
    },
  ];

  return isManager ? managerColumns : [];
}
