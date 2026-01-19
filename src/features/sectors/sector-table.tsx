"use client";

import { DataTable } from "@/components/common/data-table";
import type { ServerUser } from "@/types/server-user";
import { getSectorColumns } from "./sector-columns";
import { SectorRow } from "../types/sector-row";

type Props = {
  data: SectorRow[];
  manager: ServerUser;
};

export function SectorTable({ data, manager} : Props) {
  const columns = getSectorColumns(manager);

  return <DataTable data={data} columns={columns} />;
}
