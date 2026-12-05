import { Button } from "@/components/ui/button";
import { HeadingTitle } from "@/components/ui/texts";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { companyPath } from "@/utils/company-path";
import { Plus } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import TicketsContent from "./_components/tickets-content";
import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";

export const metadata: Metadata = {
  title: "Chamados",
};

type PageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default function Page({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<Fallback />}>
      <AllTicketsPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AllTicketsPageContent({ searchParams }: PageProps) {
  const [manager, resolvedSearchParams] = await Promise.all([
    requireServerUser(),
    searchParams,
  ]);

  const page = Number(resolvedSearchParams.page ?? 1);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Chamados</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os chamados da empresa
          </h2>
        </div>{" "}
        <Button size={"default"} asChild>
          <Link href={companyPath(manager.company.slug, "/tickets/new")}>
            Criar Chamado <Plus />
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Fallback />}>
        <TicketsContent
          companyId={manager.companyId}
          userId={manager.id}
          manager={manager}
          page={page}
        />
      </Suspense>
    </div>
  );
}
