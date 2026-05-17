import { getJobRolesForTable } from "@/helpers/services/get-job-roles";
import { ServerUser } from "@/types/server-user";

import { JobRoleTable } from "@/features/job-roles/job-role-table";

type Props = {
  manager: ServerUser;
  page?: number;
};

export async function JobRolesContent({ manager, page = 1 }: Props) {
  const result = await getJobRolesForTable(manager.companyId, page);

  return (
    <JobRoleTable 
      data={result.rows} 
      manager={manager}
      currentPage={result.page}
      pageCount={result.pageCount}
      total={result.total}
      pageSize={result.pageSize}
    />
  );
}
