import { Button } from "@/components/ui/button";
import { HeadingTitle } from "@/components/ui/texts";
import { UserTable } from "@/features/users/user-table";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { getCollaboratorsForTable } from "@/helpers/services/collaborators/get-collaborators";
import { getRolesAndJobRoles } from "@/helpers/services/get-roles";
import { listSectors } from "@/helpers/services/get-sectors";
import { companyPath } from "@/utils/company-path";
import { Plus } from "lucide-react";

import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Colaboradores",
};
export default async function CollaboratorsPage() {
  const manager = await requireServerUser();
  const rows = await getCollaboratorsForTable(manager.companyId);
  const { roles, jobRoles } = await getRolesAndJobRoles(manager.companyId);
  const sectors = await listSectors(manager.companyId);

  return (
    <div className="grid gap-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Colaboradores</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os colaboradores da empresa
          </h2>
        </div>
        <Button size={"lg"} asChild>
          <Link
            href={companyPath(
              manager.company.slug,
              "/management/collaborators/create",
            )}
          >
            Adicionar Colaborador <Plus />
          </Link>
        </Button>
      </div>
      <UserTable
        manager={manager}
        data={rows}
        jobRoles={jobRoles}
        roles={roles}
        sectors={sectors}
      />
    </div>
  );
}
