import { TicketsTable } from "@/modules/tickets/components/ticket-table";
import { getTechnicians } from "@/modules/collaborators/queries/get-technician";
import { getTicketsForTable } from "@/modules/tickets/queries/get-tickets";
import { ServerUser } from "@/types/server-user";

type Props = {
  companyId: string;
  manager: ServerUser;
  page?: number;
};

export default async function AllTicketsContent({ companyId, manager, page = 1 }: Props) {
  const [result, technicians] = await Promise.all([
    getTicketsForTable(companyId, page),
    manager.permissions.includes("ticket:assign") ? getTechnicians() : Promise.resolve(undefined),
  ]);

  return result.rows.length > 0 ? (
    <TicketsTable
      data={result.rows}
      manager={manager}
      technicians={technicians}
      currentPage={result.page}
      pageCount={result.pageCount}
      total={result.total}
      pageSize={result.pageSize}
    />
  ) : (
    <p className="text-muted-foreground">Nenhum chamado encontrado.</p>
  );
}
