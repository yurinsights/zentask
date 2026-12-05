import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";
import { getRolesAndJobRoles } from "@/helpers/services/get-roles";
import { getSectors } from "@/helpers/services/get-sectors";
import { Metadata } from "next";
import { InviteCollaboratorForm } from "../_components/invite-form";
import { HeadingTitle } from "@/components/ui/texts";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { companyPath } from "@/utils/company-path";
import { requirePermission } from "@/helpers/server/user/require-permission";

export const metadata: Metadata = {
  title: "Criar Colaborador",
};

export default function CreateCollaboratorPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <CreateCollaboratorPageContent />
    </Suspense>
  );
}

async function CreateCollaboratorPageContent() {
  const manager = await requirePermission("user:manage");
  const { roles, jobRoles } = await getRolesAndJobRoles(manager.companyId);
  const sectors = await getSectors();
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Adicionar Colaborador</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Adicione um colaborador à empresa {manager.company.name}
          </h2>
        </div>
        <Button asChild>
          <Link href={companyPath(manager.company.slug, "/management/collaborators")}>Voltar</Link>
        </Button>
      </div>
      <InviteCollaboratorForm
        roles={roles}
        jobRoles={jobRoles}
        companyId={manager.companyId}
        sectors={sectors.rows}
        companySlug={manager.company.slug}
      />
    </div>
  );
}
