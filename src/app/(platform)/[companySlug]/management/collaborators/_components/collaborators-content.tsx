import { UserTable } from "@/modules/collaborators/components/user-table";
import { getCollaboratorsForTable } from "@/modules/collaborators/queries/get-collaborators";
import { getRolesAndJobRoles } from "@/modules/collaborators/queries/get-roles";
import { listSectors } from "@/modules/sectors/queries/get-sectors";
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