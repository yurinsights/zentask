import { Suspense } from "react";
import { env } from "@/server/env";
import { Fallback } from "@/components/common/fallback";
import { getRolesAndJobRoles } from "@/modules/collaborators/queries/get-roles";
import { getSectorOptions } from "@/modules/sectors/queries/get-sector-options";
import { Metadata } from "next";
import { InviteCollaboratorForm } from "../_components/invite-form";
import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { companyPath } from "@/utils/company-path";
import { requirePermission } from "@/modules/auth/guards/require-permission";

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
  const sectors = await getSectorOptions(manager.companyId);
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <PageEyebrow>Gestão</PageEyebrow>
          <div className="space-y-1">
            <HeadingTitle>Adicionar Colaborador</HeadingTitle>
            <p className="text-xs leading-snug text-muted-foreground sm:text-sm">
              Adicione um colaborador à empresa {manager.company.name}
            </p>
          </div>
        </div>
        <Button asChild variant="outline" size="sm" className="h-9 rounded-xl px-3.5 text-xs">
          <Link href={companyPath(manager.company.slug, "/management/collaborators")}>Voltar</Link>
        </Button>
      </header>
      <InviteCollaboratorForm
        invitationsEnabled={env.RESEND_API_KEY !== "disabled"}
        roles={roles}
        jobRoles={jobRoles}
        sectors={sectors}
        companySlug={manager.company.slug}
      />
    </div>
  );
}
