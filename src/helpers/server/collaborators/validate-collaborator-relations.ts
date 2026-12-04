import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { jobRoleTable, roleTable, sectorTable } from "@/db/schema";

interface RelationInput {
  roleId: string;
  jobRoleId?: string | null;
  sectorId?: string | null;
}

export async function validateCollaboratorRelations(
  companyId: string,
  { roleId, jobRoleId, sectorId }: RelationInput,
): Promise<boolean> {
  const [role] = await db
    .select({ id: roleTable.id })
    .from(roleTable)
    .where(eq(roleTable.id, roleId))
    .limit(1);

  if (!role) return false;

  if (jobRoleId) {
    const [jobRole] = await db
      .select({ id: jobRoleTable.id })
      .from(jobRoleTable)
      .where(
        and(eq(jobRoleTable.id, jobRoleId), eq(jobRoleTable.companyId, companyId)),
      )
      .limit(1);

    if (!jobRole) return false;
  }

  if (sectorId) {
    const [sector] = await db
      .select({ id: sectorTable.id })
      .from(sectorTable)
      .where(
        and(eq(sectorTable.id, sectorId), eq(sectorTable.companyId, companyId)),
      )
      .limit(1);

    if (!sector) return false;
  }

  return true;
}
