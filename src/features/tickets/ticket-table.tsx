"use client";

import { DataTable } from "@/components/common/data-table";
import { getTicketColumns } from "./ticket-columns";
import type { ServerUser } from "@/types/server-user";
import { TicketRow } from "../types/ticket-row";

type Props = {
  data: TicketRow[];
  manager: ServerUser;
};

export function TicketsTable({ data }: Props) {
  const columns = getTicketColumns();

  return <DataTable data={data} columns={columns} rightColumn />;
}
