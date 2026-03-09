import { db } from "@/db";
import { eq } from "drizzle-orm";
import { jobRoleTable } from "@/db/schema";
import { unstable_cache } from "next/cache";
import { requireServerUser } from "../server/user/require-server-user";

export async function listJobRoles(companyId: string) {
  return db.query.jobRoleTable.findMany({
    where: eq(jobRoleTable.companyId, companyId),
    orderBy: [jobRoleTable.name],
  });
}
export async function getJobRoles() {
  const user = await requireServerUser();
  return listJobRoles(user.companyId);
}

export function getJobRolesForTable(companyId: string) {
  return unstable_cache(
    async () => {
      return listJobRoles(companyId);
    },
    [`jobRoles:${companyId}`],
    {
      tags: [`jobRoles:${companyId}`],
    }
  )();
}
