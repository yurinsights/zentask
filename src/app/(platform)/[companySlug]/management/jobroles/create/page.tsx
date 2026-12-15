import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";
import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import { JobRoleManagementForm } from "../_components/jobrole-management-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { companyPath } from "@/utils/company-path";
import { requirePermission } from "@/modules/auth/guards/require-permission";

export default function CreateJobRole() {
  return (
    <Suspense fallback={<Fallback />}>
      <CreateJobRoleContent />
    </Suspense>
  );
}

async function CreateJobRoleContent() {
  const manager = await requirePermission("user:manage");
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <PageEyebrow>Gestão</PageEyebrow>
          <div className="space-y-1">
            <HeadingTitle>Adicionar Cargo</HeadingTitle>
            <p className="text-xs leading-snug text-muted-foreground sm:text-sm">
              Adicione um novo cargo à empresa {manager.company.name}.
            </p>
          </div>
        </div>
        <Button asChild variant="outline" size="sm" className="h-9 rounded-xl px-3.5 text-xs">
          <Link
            href={companyPath(manager.company.slug, "/management/jobroles")}
          >
            Voltar
          </Link>
        </Button>
      </header>
      <JobRoleManagementForm companySlug={manager.company.slug} />
    </div>
  );
}
