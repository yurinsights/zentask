import { Button } from "@/components/ui/button";
import { HeadingTitle } from "@/components/ui/texts";
import { JobRoleTable } from "@/features/job-roles/job-role-table";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { getJobRolesForTable } from "@/helpers/services/get-job-roles";
import { companyPath } from "@/utils/company-path";
import { Plus } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cargos",
};
export default async function JobRoleManagementPage() {
  const manager = await requireServerUser();
  const rows = await getJobRolesForTable(manager.companyId);
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Cargos</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os cargos da empresa
          </h2>
        </div>
        <Button asChild size={"lg"}>
          <Link href={companyPath(manager.company.slug, "/management/jobroles/create")}>
            Adicionar novo cargo <Plus />
          </Link>
        </Button>
      </div>

      <JobRoleTable data={rows} manager={manager} />
    </div>
  );
}
