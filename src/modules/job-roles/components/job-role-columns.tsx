import { ColumnDef } from "@tanstack/react-table";
import type { ServerUser } from "@/types/server-user";
import { JobRoleRow } from "../types/job-role-row";

export function getJobRoleColumns(
  currentUser: ServerUser
): ColumnDef<JobRoleRow>[] {
  const isManager = currentUser.permissions.includes("user:manage");
  const managerColumns: ColumnDef<JobRoleRow>[] = [
    {
      accessorKey: "name",
      header: "Nome",
    },
    {
      accessorKey: "createdAt",
      header: "Criado em",
      cell: ({ row }) =>
        new Date(row.original.createdAt).toLocaleDateString("pt-BR"),
    },
  ];

  return isManager ? managerColumns : [];
}
