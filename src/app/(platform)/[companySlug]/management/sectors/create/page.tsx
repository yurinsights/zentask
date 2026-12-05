import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";
import { HeadingTitle } from "@/components/ui/texts";
import { SectorManagementForm } from "../_components/sector-management-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { companyPath } from "@/utils/company-path";
import { requirePermission } from "@/helpers/server/user/require-permission";

export default function CreateSector() {
  return (
    <Suspense fallback={<Fallback />}>
      <CreateSectorContent />
    </Suspense>
  );
}

async function CreateSectorContent() {
  const manager = await requirePermission("user:manage");
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <HeadingTitle>Adicionar Setor</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Adicione um novo setor à empresa {manager.company.name}.{" "}
          </h2>
        </div>
        <Button asChild>
          <Link href={companyPath(manager.company.slug, "/management/sectors")}>
            Voltar
          </Link>
        </Button>
      </div>
      <SectorManagementForm companySlug={manager.company.slug} />
    </div>
  );
}
