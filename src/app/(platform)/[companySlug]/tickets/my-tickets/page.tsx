import { Button } from "@/components/ui/button";
import { HeadingTitle } from "@/components/ui/texts";
import { TicketsTable } from "@/features/tickets/ticket-table";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { getTicketsForTable } from "@/helpers/services/tickets/get-tickets";
import { Plus } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Meus Chamados",
};

export default async function Page() {
  const user = await getServerUser();

  const rows = await getTicketsForTable(user.companyId, user.id);
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Meus Chamados</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os chamados criados por você, {user.name}.
          </h2>
        </div>{" "}
        <Button size={"lg"} asChild>
          <Link href={"/management/sectors/create"}>
            Criar Chamado <Plus />
          </Link>
        </Button>
      </div>

       <TicketsTable data={rows} manager={user} />
    </div>
  );
}
