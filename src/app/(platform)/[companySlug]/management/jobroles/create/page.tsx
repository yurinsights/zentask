import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";
import { HeadingTitle } from "@/components/ui/texts";
import { JobRoleManagementForm } from "../_components/jobrole-management-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { companyPath } from "@/utils/company-path";
import { requirePermission } from "@/helpers/server/user/require-permission";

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
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Adicionar Cargo</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Adicione um novo cargo à empresa {manager.company.name}.
          </h2>
        </div>
        <Button asChild>
          <Link
            href={companyPath(manager.company.slug, "/management/jobroles")}
          >
            Voltar
          </Link>
        </Button>
      </div>
      <JobRoleManagementForm companySlug={manager.company.slug} />
    </div>
  );
}
