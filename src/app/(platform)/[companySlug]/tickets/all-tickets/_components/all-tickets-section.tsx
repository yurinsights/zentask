import { TicketsTable } from "@/features/tickets/ticket-table";
import { getTechnicians } from "@/helpers/services/get-technician";
import { getTicketsForTable } from "@/helpers/services/tickets/get-tickets";
import { ServerUser } from "@/types/server-user";

type Props = {
  companyId: string;
  manager: ServerUser;
};

export default async function AllTicketsContent({ companyId, manager }: Props) {
  const rows = await getTicketsForTable(companyId);
  const technicians = manager.permissions.includes("ticket:assign")
    ? await getTechnicians()
    : undefined;

  return <TicketsTable data={rows} manager={manager} tecnicians={technicians} />;
}
