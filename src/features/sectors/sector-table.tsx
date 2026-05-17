"use client";

import { DataTable } from "@/components/common/data-table";
import type { ServerUser } from "@/types/server-user";
import { getSectorColumns } from "./sector-columns";
import { SectorRow } from "../types/sector-row";

type Props = {
  data: SectorRow[];
  manager: ServerUser;
  currentPage: number;
  pageCount: number;
  total: number;
  pageSize: number;
};

export function SectorTable({ 
  data, 
  manager,
  currentPage,
  pageCount,
  total,
  pageSize,
}: Props) {
  const columns = getSectorColumns(manager);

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
