"use client";

import { DataTable } from "@/components/common/data-table";
import { getUserColumns } from "./user-columns";
import type { ServerUser } from "@/types/server-user";
import { UserRow } from "../types/user-row";

type Props = {
  data: UserRow[];
  manager: ServerUser;
  roles: { id: string; name: string }[];
  jobRoles: { id: string; name: string }[];
  sectors: { id: string; name: string }[];
  currentPage: number;
  pageCount: number;
  total: number;
  pageSize: number;
};

export function UserTable({ 
  data, 
  manager, 
  jobRoles, 
  roles, 
  sectors,
  currentPage,
  pageCount,
  total,
  pageSize,
}: Props) {
  const columns = getUserColumns(manager, roles, jobRoles, sectors);

  return (
    <DataTable 
      data={data} 
      columns={columns} 
      rightColumn 
      currentPage={currentPage}
      pageCount={pageCount}
      total={total}
      pageSize={pageSize}
    />
  );
}
