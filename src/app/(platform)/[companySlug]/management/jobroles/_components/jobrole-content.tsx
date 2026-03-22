import { getJobRolesForTable } from "@/helpers/services/get-job-roles";
import { ServerUser } from "@/types/server-user";

import { JobRoleTable } from "@/features/job-roles/job-role-table";

export async function JobRolesContent({ manager }: { manager: ServerUser }) {
  const rows = await getJobRolesForTable(manager.companyId);

  return <JobRoleTable data={rows} manager={manager} />;
}
