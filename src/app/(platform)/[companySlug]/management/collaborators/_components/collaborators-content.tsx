import { UserTable } from "@/features/users/user-table";
import { getCollaboratorsForTable } from "@/helpers/services/collaborators/get-collaborators";
import { getRolesAndJobRoles } from "@/helpers/services/get-roles";
import { listSectors } from "@/helpers/services/get-sectors";
import { ServerUser } from "@/types/server-user";

type Props = {
  manager: ServerUser;
  page?: number;
};

export async function CollaboratorsContent({ manager, page = 1 }: Props) {
  const [result, rolesData, sectors] = await Promise.all([
    getCollaboratorsForTable(manager.companyId, page),
    getRolesAndJobRoles(manager.companyId),
    listSectors(manager.companyId),
  ]);

  const { roles, jobRoles } = rolesData;

  return (
    <UserTable
      manager={manager}
      data={result.rows}
      jobRoles={jobRoles}
      roles={roles}
      sectors={sectors}
      currentPage={result.page}
      pageCount={result.pageCount}
      total={result.total}
      pageSize={result.pageSize}
    />
  );
}