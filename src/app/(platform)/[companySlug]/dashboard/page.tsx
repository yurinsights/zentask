import { dashboardPeriod } from "@/modules/dashboard/queries/dashboard-timeline";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DashboardContent } from "./_components/dashboard-content";
import { DashboardSkeleton } from "./_components/dashboard-skeleton";
import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/modules/auth/guards/require-permission";
import { requireTenantUser } from "@/modules/auth/guards/require-tenant-user";
import { companyPath } from "@/utils/company-path";

type Params = Promise<{ companySlug: string }>;

export default function DashboardPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ filter?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardPageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardPageContent({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ filter?: string | string[] }>;
}) {
  const { companySlug } = await params;
  const user = await requireTenantUser(companySlug);
  await requirePermission("ticket:assign");
  const period = dashboardPeriod((await searchParams).filter);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <PageEyebrow>Visão geral</PageEyebrow>
          <div className="space-y-1">
            <HeadingTitle>Dashboard</HeadingTitle>
            <p className="text-xs leading-snug text-muted-foreground sm:text-sm">
              Acompanhamento de chamados, taxa de resolução e carga por setor
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <nav
            className="inline-flex items-center gap-1 rounded-xl border border-border/90 bg-muted/75 p-0.75"
            aria-label="Período da linha do tempo"
          >
            {(["monthly", "yearly"] as const).map((option) => (
              <Link
                key={option}
                className="inline-flex min-h-7.5 items-center justify-center rounded-[9px] border border-transparent px-3 text-xs font-semibold tracking-tight text-muted-foreground transition-[background-color,color,border-color,box-shadow] duration-200 ease-[var(--ease-out)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:border-border/85 aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-xs"
                aria-current={period.filter === option ? "page" : undefined}
                href={companyPath(
                  user.company.slug,
                  `/dashboard?filter=${option}`,
                )}
              >
                {option === "monthly" ? "Mensal" : "Anual"}
              </Link>
            ))}
          </nav>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-xl px-3.5 text-xs"
          >
            <Link href={companyPath(user.company.slug, "/reports")}>
              Relatórios
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
          </Button>
        </div>
      </header>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent
          permissions={user.permissions}
          companyId={user.companyId}
          companySlug={user.company.slug}
          period={period}
        />
      </Suspense>
    </div>
  );
}
