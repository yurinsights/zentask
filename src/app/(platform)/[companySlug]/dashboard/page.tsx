import type { TimelineFilter } from "@/helpers/services/dashboard/dashboard-types";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DashboardContent } from "./_components/dashboard-content";
import { Fallback } from "@/components/common/fallback";
import { HeadingTitle } from "@/components/ui/texts";
import { Button } from "@/components/ui/button";
import { requireTenantUser } from "@/helpers/server/user/require-tenant-user";
import { cn } from "@/lib/utils";
import { companyPath } from "@/utils/company-path";

type Params = Promise<{ companySlug: string }>;

export default function DashboardPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ filter?: TimelineFilter }>;
}) {
  return (
    <Suspense fallback={<Fallback />}>
      <DashboardPageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardPageContent({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{ filter?: TimelineFilter }>;
}) {
  const { companySlug } = await params;
  const user = await requireTenantUser(companySlug);
  const { filter = "monthly" } = await searchParams;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-0.5">
          <HeadingTitle>Dashboard</HeadingTitle>
          <p className="text-xs leading-snug text-muted-foreground sm:text-[13px]">
            Visão geral de chamados, resolução e carga por setor
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Segmented Period Filter */}
          <div
            className="inline-flex items-center gap-0.5 rounded-lg border border-border/60 bg-muted/50 p-0.5"
            role="group"
            aria-label="Período da linha do tempo"
          >
            <Link
              href={companyPath(user.company.slug, "/dashboard?filter=monthly")}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs transition-[color,background-color] duration-150",
                filter === "monthly"
                  ? "bg-background font-medium text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Mensal
            </Link>
            <Link
              href={companyPath(user.company.slug, "/dashboard?filter=yearly")}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs transition-[color,background-color] duration-150",
                filter === "yearly"
                  ? "bg-background font-medium text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Anual
            </Link>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 gap-1 border-border/70 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.97]"
          >
            <Link href={companyPath(user.company.slug, "/reports")}>
              Relatórios
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
          </Button>
        </div>
      </div>

      <Suspense fallback={<Fallback />}>
        <DashboardContent
          companyId={user.companyId}
          companySlug={user.company.slug}
          filter={filter}
        />
      </Suspense>
    </div>
  );
}
