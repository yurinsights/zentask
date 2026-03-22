import { UserTable } from "@/features/users/user-table";
import { getCollaboratorsForTable } from "@/helpers/services/collaborators/get-collaborators";
import { getRolesAndJobRoles } from "@/helpers/services/get-roles";
import { listSectors } from "@/helpers/services/get-sectors";
import { ServerUser } from "@/types/server-user";

export async function CollaboratorsContent({ manager }: { manager: ServerUser }) {
  const [rows, rolesData, sectors] = await Promise.all([
    getCollaboratorsForTable(manager.companyId),
    getRolesAndJobRoles(manager.companyId),
    listSectors(manager.companyId),
  ]);

  const { roles, jobRoles } = rolesData;

  return (
    <UserTable
      manager={manager}
      data={rows}
      jobRoles={jobRoles}
      roles={roles}
      sectors={sectors}
    />
  );
}