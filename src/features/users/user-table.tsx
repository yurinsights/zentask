"use client";

import { DataTable } from "@/components/common/data-table";
import { getUserColumns } from "./user-columns";
import type { ServerUser } from "@/types/server-user";
import { UserRow } from "../types/user-row";

type Props = {
  data: UserRow[];
  manager: ServerUser;
};

export function UserTable({ data, manager }: Props) {
  const columns = getUserColumns(manager);

  return <DataTable data={data} columns={columns} />;
}
