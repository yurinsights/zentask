import { db } from "@/db";
import { jobRoleTable, roleTable, userTable } from "@/db/schema";
import { and, asc, eq, sql } from "drizzle-orm";
import { requireServerUser } from "@/modules/auth/guards/require-server-user";

export function eligibleTechnician(companyId: string) {
  return and(
    eq(userTable.companyId, companyId),
    eq(userTable.isActive, true),
    sql`lower(${roleTable.name}) in ('technician', 'admin')`,
  );
}

export async function listTechnicians(companyId: string) {
  const rows = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      jobRoleId: jobRoleTable.id,
      jobRoleName: jobRoleTable.name,
    })
    .from(userTable)
    .innerJoin(roleTable, eq(userTable.roleId, roleTable.id))
    .leftJoin(jobRoleTable, eq(userTable.jobRoleId, jobRoleTable.id))
    .where(eligibleTechnician(companyId))
    .orderBy(asc(userTable.name));

  return rows.map((u) => ({
    id: u.id,
    name: u.name,
    jobrole: u.jobRoleId ? { id: u.jobRoleId, name: u.jobRoleName ?? "" } : null,
  }));
}

export async function getTechnicians() {
  const user = await requireServerUser();

  return listTechnicians(user.companyId);
}
