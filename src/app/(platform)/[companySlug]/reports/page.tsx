import { Suspense } from "react";
import { HeadingTitle } from "@/components/ui/texts";
import ReportsContent from "./_components/reports-content";
import { Fallback } from "@/components/common/fallback";
import { requireTenantUser } from "@/helpers/server/user/require-tenant-user";

type Params = Promise<{ companySlug: string }>;

export default async function ReportsPage({
  params,
}: {
  params: Params;
}) {
  const { companySlug } = await params;
  const user = await requireTenantUser(companySlug);

  return (
    <div className="space-y-6">
      <div>
        <HeadingTitle>Relatórios</HeadingTitle>
        <p className="text-muted-foreground">
          Análise detalhada de métricas e performance
        </p>
      </div>

      <Suspense fallback={<Fallback />}>
        <ReportsContent companyId={user.companyId} />
      </Suspense>
    </div>
  );
}