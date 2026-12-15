import { pageWindow } from "@/utils/parse-page";
import { db } from "@/db";
import {
  jobRoleTable,
  roleTable,
  sectorTable,
  ticketAssignmentTable,
  ticketTable,
  userTable,
} from "@/db/schema";
import { requireServerUser } from "@/modules/auth/guards/require-server-user";
import { UserRow } from "../types/user-row";
import { cacheTags } from "@/server/cache";
import { count, desc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

export async function listCollaborators(companyId: string, page = 1) {
  const where = eq(userTable.companyId, companyId);

  const { rows, pagination } = await db.transaction(
    async (tx) => {
      const [{ total }] = await tx
        .select({ total: count() })
        .from(userTable)
        .where(where);
      const { offset, ...pagination } = pageWindow(page, total);
      const rows = await tx
        .select({
          id: userTable.id,
          name: userTable.name,
          email: userTable.email,
          role: roleTable.name,
          sector: sectorTable.name,
          jobRole: jobRoleTable.name,
          jobRoleId: userTable.jobRoleId,
          roleId: userTable.roleId,
          sectorId: userTable.sectorId,
          emailVerified: userTable.emailVerified,
          isActive: userTable.isActive,
          ticketsCount: sql<number>`(
          SELECT count(*)::int
          FROM ${ticketTable}
          WHERE ${ticketTable.createdById} = ${userTable.id}
            AND ${ticketTable.companyId} = ${companyId}
        )`,
          assignmentsCount: sql<number>`(
          SELECT count(*)::int
          FROM ${ticketAssignmentTable}
          WHERE ${ticketAssignmentTable.userId} = ${userTable.id}
        )`,
        })
        .from(userTable)
        .leftJoin(roleTable, eq(userTable.roleId, roleTable.id))
        .leftJoin(sectorTable, eq(userTable.sectorId, sectorTable.id))
        .leftJoin(jobRoleTable, eq(userTable.jobRoleId, jobRoleTable.id))
        .where(where)
        .orderBy(desc(userTable.createdAt), desc(userTable.id))
        .limit(pagination.pageSize)
        .offset(offset);
      return { rows, pagination };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );

  const mappedRows: UserRow[] = rows.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role ?? "—",
    sector: u.sector ?? "—",
    jobRoleId: u.jobRoleId,
    jobRole: u.jobRole ?? null,
    roleId: u.roleId,
    sectorId: u.sectorId ?? "",
    emailVerified: u.emailVerified,
    isActive: u.isActive,
    ticketsCount: Number(u.ticketsCount ?? 0),
    assignmentsCount: Number(u.assignmentsCount ?? 0),
  }));

  return {
    rows: mappedRows,
    ...pagination,
  };
}

export async function getCollaborators() {
  const user = await requireServerUser();
  return listCollaborators(user.companyId);
}

export async function getCollaboratorsForTable(
  companyId: string,
  page: number = 1,
) {
  "use cache";
  cacheTag(cacheTags.collaborators(companyId));
  cacheLife("minutes");

  return listCollaborators(companyId, page);
}
