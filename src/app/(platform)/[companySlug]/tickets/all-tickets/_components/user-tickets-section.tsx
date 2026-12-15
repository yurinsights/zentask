import { getTechnicians } from "@/modules/collaborators/queries/get-technician";
import { TicketsTable } from "@/modules/tickets/components/ticket-table";
import { getTicketsForTable } from "@/modules/tickets/queries/get-tickets";
import { ServerUser } from "@/types/server-user";

type Props = {
  companyId: string;
  userId: string;
  manager: ServerUser;
  page?: number;
};

export default async function UserTicketsContent({
  companyId,
  userId,
  manager,
  page = 1,
}: Props) {
  const [rows, technicians] = await Promise.all([
    getTicketsForTable(companyId, page, userId),
    manager.permissions.includes("ticket:assign") ? getTechnicians() : undefined,
  ]);

  return rows.rows.length > 0 ? (
    <TicketsTable
      data={rows.rows}
      manager={manager}
      technicians={technicians}
      currentPage={rows.page}
      pageCount={rows.pageCount}
      total={rows.total}
      pageSize={rows.pageSize}
    />
  ) : (
    <p className="text-muted-foreground">Você não criou nenhum chamado.</p>
  );
}
