"use client";

import { DataTable } from "@/components/common/data-table";
import type { ServerUser } from "@/types/server-user";
import { getJobRoleColumns } from "./job-role-columns";
import { JobRoleRow } from "../types/job-role-row";

type Props = {
  data: JobRoleRow[];
  manager: ServerUser;
};

export function JobRoleTable({ data, manager} : Props) {
  const columns = getJobRoleColumns(manager);

  return <DataTable data={data} columns={columns} />;
}
