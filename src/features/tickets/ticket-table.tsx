"use client";

import { DataTable } from "@/components/common/data-table";
import { getTicketColumns, Technician } from "./ticket-columns";
import type { ServerUser } from "@/types/server-user";
import { TicketRow } from "../types/ticket-row";

type Props = {
  data: TicketRow[];
  manager: ServerUser;
  tecnicians?: Technician[];
};

export function TicketsTable({
  data,
  manager,
  tecnicians,
}: Props) {
  const safeTechnicians = tecnicians ?? [];

  const columns = getTicketColumns(manager, safeTechnicians);

  return <DataTable data={data} columns={columns} rightColumn />;
}
