"use client";

import { DataTable } from "@/components/common/data-table";
import type { ServerUser } from "@/types/server-user";
import { getJobRoleColumns } from "./job-role-columns";
import { JobRoleRow } from "../types/job-role-row";

type Props = {
  data: JobRoleRow[];
  manager: ServerUser;
  currentPage: number;
  pageCount: number;
  total: number;
  pageSize: number;
};

export function JobRoleTable({ 
  data, 
  manager,
  currentPage,
  pageCount,
  total,
  pageSize,
}: Props) {
  const columns = getJobRoleColumns(manager);

  return (
    <DataTable 
      data={data} 
      columns={columns}
      currentPage={currentPage}
      pageCount={pageCount}
      total={total}
      pageSize={pageSize}
    />
  );
}
