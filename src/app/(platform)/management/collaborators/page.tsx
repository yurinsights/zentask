import { HeadingTitle } from "@/components/ui/texts";
import { InviteCollaboratorForm } from "./_components/invite-form";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { getRolesAndJobRoles } from "@/helpers/services/get-roles";
import { getSectors } from "@/helpers/services/get-sectors";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chamados",
};
export default async function CollaboratorsPage() {
  const admin = await getServerUser();
  const { roles, jobRoles } = await getRolesAndJobRoles(admin.companyId);
  const sectors = await getSectors();
  return (
    <div className="grid gap-6">
      <div className="space-y-1">
        <HeadingTitle>Colaboradores</HeadingTitle>
        <h2 className="text-md text-muted-foreground">
          Veja todos os colaboradores da empresa
        </h2>
      </div>
      <InviteCollaboratorForm
        roles={roles}
        jobRoles={jobRoles}
        companyId={admin.companyId}
        sectors={sectors}
      />
    </div>
  );
}
