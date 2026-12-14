import { Suspense } from "react";
import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import ReportsContent from "./_components/reports-content";
import { Fallback } from "@/components/common/fallback";
import { requireTenantUser } from "@/helpers/server/user/require-tenant-user";
import { requirePermission } from "@/helpers/server/user/require-permission";
import {
  ReportPeriod,
  ReportsFilters,
} from "@/helpers/services/reports/reports-types";

type Params = Promise<{ companySlug: string }>;
type SearchParams = Promise<{
  period?: string;
  from?: string;
  to?: string;
  sectorId?: string;
  priority?: string;
  technicianId?: string;
}>;

const VALID_PERIODS: ReportPeriod[] = ["7d", "30d", "90d", "custom"];
const VALID_PRIORITIES = ["low", "medium", "high"] as const;

export default function ReportsPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<Fallback />}>
      <ReportsPageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ReportsPageContent({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ companySlug }, sp] = await Promise.all([params, searchParams]);
  const user = await requireTenantUser(companySlug);
  await requirePermission("ticket:assign");

  const period: ReportPeriod = VALID_PERIODS.includes(sp.period as ReportPeriod)
    ? (sp.period as ReportPeriod)
    : "30d";

  const priority = VALID_PRIORITIES.includes(
    sp.priority as (typeof VALID_PRIORITIES)[number],
  )
    ? (sp.priority as "low" | "medium" | "high")
    : undefined;

  const filters: ReportsFilters = {
    period,
    from: sp.from || undefined,
    to: sp.to || undefined,
    sectorId: sp.sectorId || undefined,
    priority,
    technicianId: sp.technicianId || undefined,
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5 border-b border-border/70 pb-5">
        <PageEyebrow>Análises</PageEyebrow>
        <div className="space-y-1">
          <HeadingTitle>Relatórios</HeadingTitle>
          <p className="text-xs leading-snug text-muted-foreground sm:text-sm">
            Análise histórica, performance da equipe e gargalos de SLA
          </p>
        </div>
      </header>

      <Suspense fallback={<Fallback />}>
        <ReportsContent
          companyId={user.companyId}
          companySlug={companySlug}
          filters={filters}
        />
      </Suspense>
    </div>
  );
}
