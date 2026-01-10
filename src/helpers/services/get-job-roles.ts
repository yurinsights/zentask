import { db } from "@/db";
import { getServerUser } from "../server/user/get-server-user";

import { eq } from "drizzle-orm";
import { jobRoleTable } from "@/db/schema";

export async function listJobRoles(companyId: string) {
  return db.query.jobRoleTable.findMany({
    where: eq(jobRoleTable.companyId, companyId),
  });
}

export async function getJobRoles() {
  const user = await getServerUser();

  return listJobRoles(user.companyId);
}
