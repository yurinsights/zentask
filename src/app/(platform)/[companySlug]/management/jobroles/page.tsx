import { parsePageParam, type PageParams } from "@/utils/parse-page";
import { Button } from "@/components/ui/button";
import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import { requirePermission } from "@/modules/auth/guards/require-permission";
import { companyPath } from "@/utils/company-path";
import { Fallback } from "@/components/common/fallback";
import { Plus } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { JobRolesContent } from "./_components/jobrole-content";

export const metadata: Metadata = {
  title: "Cargos",
};
export default function JobRoleManagementPage(props: PageParams) {
  return (
    <Suspense fallback={<Fallback />}>
      <JobRoleManagementPageContent {...props} />
    </Suspense>
  );
}

async function JobRoleManagementPageContent({ searchParams }: PageParams) {
  const page = parsePageParam((await searchParams).page);
  const manager = await requirePermission("user:manage");
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <PageEyebrow>Gestão</PageEyebrow>
          <div className="space-y-1">
            <HeadingTitle>Cargos</HeadingTitle>
            <p className="text-xs leading-snug text-muted-foreground sm:text-sm">
              Gerencie os cargos e funções da empresa
            </p>
          </div>
        </div>
        <Button asChild size="sm" className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-medium">
          <Link
            href={companyPath(
              manager.company.slug,
              "/management/jobroles/create",
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar cargo
          </Link>
        </Button>
      </header>

      <Suspense fallback={<Fallback />}>
        <JobRolesContent manager={manager} page={page} />
      </Suspense>
    </div>
  );
}
