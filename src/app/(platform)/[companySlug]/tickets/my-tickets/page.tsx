import { Button } from "@/components/ui/button";
import { HeadingTitle } from "@/components/ui/texts";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { companyPath } from "@/utils/company-path";
import { Plus } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import MyTicketsContent from "./_components/my-tickets-content";
import { Fallback } from "@/components/common/fallback";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Meus Chamados",
};

export default async function Page() {
  const user = await requireServerUser();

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
          <Link href={companyPath(user.company.slug, "/tickets/new")}>
            Criar Chamado <Plus />
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Fallback />}>
        <MyTicketsContent
          companyId={user.companyId}
          userId={user.id}
          manager={user}
        />
      </Suspense>
    </div>
  );
}
