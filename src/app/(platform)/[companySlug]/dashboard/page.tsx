import type { TimelineFilter } from "@/helpers/services/dashboard/dashboard-types";
import { Suspense } from "react";
import { DashboardContent } from "./_components/dashboard-content";
import { Fallback } from "@/components/common/fallback";
import { HeadingTitle } from "@/components/ui/texts";
import { requireTenantUser } from "@/helpers/server/user/require-tenant-user";

type Params = Promise<{ companySlug: string }>;

export default async function DashboardPage({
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
    <div className="space-y-6">
      <div>
        <HeadingTitle>Dashboard</HeadingTitle>
        <p className="text-sm md:text-md text-muted-foreground">
          Visão geral dos tickets e métricas de performance
        </p>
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
