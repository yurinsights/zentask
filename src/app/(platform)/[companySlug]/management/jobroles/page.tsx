import { Button } from "@/components/ui/button";
import { HeadingTitle } from "@/components/ui/texts";
import { requirePermission } from "@/helpers/server/user/require-permission";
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
export default function JobRoleManagementPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <JobRoleManagementPageContent />
    </Suspense>
  );
}

async function JobRoleManagementPageContent() {
  const manager = await requirePermission("user:manage");
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Cargos</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os cargos da empresa
          </h2>
        </div>
        <Button asChild size={"default"}>
          <Link
            href={companyPath(
              manager.company.slug,
              "/management/jobroles/create",
            )}
          >
            Adicionar novo cargo <Plus />
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Fallback />}>
        <JobRolesContent manager={manager} />
      </Suspense>
    </div>
  );
}
