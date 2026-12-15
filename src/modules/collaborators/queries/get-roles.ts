import { db } from "@/db";
import { roleTable, jobRoleTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getRolesAndJobRoles(companyId: string) {
  const [roles, jobRoles] = await Promise.all([
    db
      .select({
        id: roleTable.id,
        name: roleTable.name,
      })
      .from(roleTable),
    db
      .select({
        id: jobRoleTable.id,
        name: jobRoleTable.name,
      })
      .from(jobRoleTable)
      .where(eq(jobRoleTable.companyId, companyId)),
  ]);

  return { roles, jobRoles };
}
