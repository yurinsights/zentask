import { and, eq, sql } from "drizzle-orm";
import { roleTable, userTable } from "@/db/schema";

export function eligibleTechnician(companyId: string) {
  return and(
    eq(userTable.companyId, companyId),
    eq(userTable.isActive, true),
    sql`lower(${roleTable.name}) in ('technician', 'admin')`,
  );
}
