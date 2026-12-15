import { parsePageParam } from "@/utils/parse-page";
import { Button } from "@/components/ui/button";
import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import { requirePermission } from "@/modules/auth/guards/require-permission";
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
  searchParams: Promise<{ page?: string | string[]; tab?: string | string[] }>;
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
    requirePermission("ticket:view"),
    searchParams,
  ]);

  const mine = !manager.permissions.includes("ticket:assign") || resolvedSearchParams.tab === "my";
  const page = parsePageParam(resolvedSearchParams.page);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <PageEyebrow>Chamados</PageEyebrow>
          <div className="space-y-1">
            <HeadingTitle>{mine ? "Meus chamados" : "Chamados"}</HeadingTitle>
            <p className="text-xs leading-snug text-muted-foreground sm:text-sm">
              {mine ? "Acompanhe os chamados que você abriu." : "Veja e gerencie todos os chamados da empresa."}
            </p>
          </div>
        </div>
        {manager.permissions.includes("ticket:create") && (
          <Button size="sm" asChild className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-medium">
            <Link href={companyPath(manager.company.slug, "/tickets/new")}>
              <Plus className="h-3.5 w-3.5" />
              Criar chamado
            </Link>
          </Button>
        )}
      </header>

      <Suspense fallback={<Fallback />}>
        <TicketsContent
          companyId={manager.companyId}
          userId={manager.id}
          manager={manager}
          page={page} mine={mine}
        />
      </Suspense>
    </div>
  );
}
