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
  const [roleRows, jobRoleRows, sectorRows] = await Promise.all([
    db
      .select({ id: roleTable.id })
      .from(roleTable)
      .where(eq(roleTable.id, roleId))
      .limit(1),
    jobRoleId
      ? db
          .select({ id: jobRoleTable.id })
          .from(jobRoleTable)
          .where(
            and(
              eq(jobRoleTable.id, jobRoleId),
              eq(jobRoleTable.companyId, companyId),
            ),
          )
          .limit(1)
      : Promise.resolve([{ id: "skip" }]),
    sectorId
      ? db
          .select({ id: sectorTable.id })
          .from(sectorTable)
          .where(
            and(
              eq(sectorTable.id, sectorId),
              eq(sectorTable.companyId, companyId),
            ),
          )
          .limit(1)
      : Promise.resolve([{ id: "skip" }]),
  ]);

  return Boolean(roleRows[0] && jobRoleRows[0] && sectorRows[0]);
}
