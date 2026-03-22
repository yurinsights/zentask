import { TicketsTable } from "@/features/tickets/ticket-table";
import { getTicketsForTable } from "@/helpers/services/tickets/get-tickets";
import { ServerUser } from "@/types/server-user";

type Props = {
  companyId: string;
  userId: string;
  manager: ServerUser;
};

export default async function UserTicketsContent({
  companyId,
  userId,
  manager,
}: Props) {
  const rows = await getTicketsForTable(companyId, userId);

  return rows.length > 0 ? (
    <TicketsTable data={rows} manager={manager} />
  ) : (
    <p className="text-muted-foreground">Você não criou nenhum chamado.</p>
  );
}
