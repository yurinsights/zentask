"use client";

import { DataTable } from "@/components/common/data-table";
import { getTicketColumns, Technician } from "./ticket-columns";
import type { ServerUser } from "@/types/server-user";
import { TicketRow } from "../types/ticket-row";

type Props = {
  data: TicketRow[];
  manager: ServerUser;
  technicians?: Technician[];
  currentPage: number;
  pageCount: number;
  total: number;
  pageSize: number;
};

export function TicketsTable({
  data,
  manager,
  technicians,
  currentPage,
  pageCount,
  total,
  pageSize,
}: Props) {
  const safeTechnicians = technicians ?? [];

  const columns = getTicketColumns(manager, safeTechnicians);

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
