import { getJobRolesForTable } from "@/modules/job-roles/queries/get-job-roles";
import { ServerUser } from "@/types/server-user";

import { JobRoleTable } from "@/modules/job-roles/components/job-role-table";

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
