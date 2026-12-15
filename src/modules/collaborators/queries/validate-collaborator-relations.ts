import { and, eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { jobRoleTable, roleTable, sectorTable } from "@/db/schema";

interface RelationInput {
  roleId: string;
  jobRoleId?: string | null;
  sectorId?: string | null;
}

export async function validateCollaboratorRelations(
  companyId: string,
  { roleId, jobRoleId, sectorId }: RelationInput,
  database: Pick<PgDatabase<PgQueryResultHKT>, "select">,
): Promise<boolean> {
  const [roleRows, jobRoleRows, sectorRows] = await Promise.all([
    database
      .select({ id: roleTable.id })
      .from(roleTable)
      .where(eq(roleTable.id, roleId))
      .limit(1),
    jobRoleId
      ? database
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
      ? database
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
