import { Button } from "@/components/ui/button";
import { HeadingTitle } from "@/components/ui/texts";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { companyPath } from "@/utils/company-path";
import { Plus } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import AllTicketsContent from "./_components/all-tickets-content";
import { Fallback } from "@/components/common/fallback";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Chamados",
};

export default async function Page() {
  const manager = await requireServerUser();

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

      <Suspense fallback={<Fallback />}>
        <AllTicketsContent companyId={manager.companyId} manager={manager} />
      </Suspense>
    </div>
  );
}
