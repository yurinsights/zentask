import { Suspense } from "react";
import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import ReportsContent from "./_components/reports-content";
import { Fallback } from "@/components/common/fallback";
import { requireTenantUser } from "@/modules/auth/guards/require-tenant-user";
import { requirePermission } from "@/modules/auth/guards/require-permission";
import Link from "next/link";
import { redirect } from "next/navigation";
import { companyPath } from "@/utils/company-path";
import { parseReportFilters, type ReportParams } from "@/modules/reports/filters";

type Params = Promise<{ companySlug: string }>;
type SearchParams = Promise<ReportParams>;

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

  const result = parseReportFilters(sp);
  const path = companyPath(user.company.slug, "/reports");
  if ("filters" in result && result.filters.period !== "custom" && (sp.from !== undefined || sp.to !== undefined)) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(sp)) {
      if (key !== "from" && key !== "to" && typeof value === "string") query.set(key, value);
    }
    redirect(query.size ? `${path}?${query}` : path);
  }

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

      {"error" in result ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm text-destructive">{result.error}</p>
          <Link className="text-sm underline" href={path}>Voltar aos últimos 30 dias</Link>
        </div>
      ) : (
        <Suspense fallback={<Fallback />}>
          <ReportsContent
            companyId={user.companyId}
            companySlug={companySlug}
            filters={result.filters}
          />
        </Suspense>
      )}
    </div>
  );
}
