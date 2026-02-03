import { Button } from "@/components/ui/button";
import { HeadingTitle } from "@/components/ui/texts";
import { TicketsTable } from "@/features/tickets/ticket-table";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { getTechnicians } from "@/helpers/services/get-technician";
import { getTicketsForTable } from "@/helpers/services/tickets/get-tickets";
import { companyPath } from "@/utils/company-path";
import { Plus } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Chamados",
};

export default async function Page() {
  const manager = await requireServerUser();

  const rows = await getTicketsForTable(manager.companyId);
  const technicians = manager.permissions.includes("ticket:assign")
    ? await getTechnicians()
    : undefined;
    
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Chamados</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os chamados da empresa
          </h2>
        </div>{" "}
        <Button size={"lg"} asChild>
          <Link href={companyPath(manager.company.slug, "/tickets/new")}>
            Criar Chamado <Plus />
          </Link>
        </Button>
      </div>

      <TicketsTable data={rows} manager={manager} tecnicians={technicians} />
    </div>
  );
}
