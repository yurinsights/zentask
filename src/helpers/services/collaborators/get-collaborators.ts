import { db } from "@/db";
import {
  jobRoleTable,
  roleTable,
  sectorTable,
  ticketAssignmentTable,
  ticketTable,
  userTable,
} from "@/db/schema";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { UserRow } from "@/features/types/user-row";
import { cacheTags } from "@/lib/cache-tags";
import { count, desc, eq, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";

const PAGE_SIZE = 10;

export async function listCollaborators(companyId: string, page = 1) {
  const safePage = Math.max(1, Math.floor(page));
  const offset = (safePage - 1) * PAGE_SIZE;

  const where = eq(userTable.companyId, companyId);

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: userTable.id,
        name: userTable.name,
        email: userTable.email,
        role: roleTable.name,
        sector: sectorTable.name,
        jobRole: jobRoleTable.name,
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
      .orderBy(desc(userTable.createdAt))
      .limit(PAGE_SIZE)
      .offset(offset),
    db.select({ total: count() }).from(userTable).where(where),
  ]);

  const mappedRows: UserRow[] = rows.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role ?? "—",
    sector: u.sector ?? "—",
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
    total: Number(total),
    page: safePage,
    pageSize: PAGE_SIZE,
    pageCount: Math.ceil(Number(total) / PAGE_SIZE),
  };
}

export async function getCollaborators() {
  const user = await requireServerUser();
  return listCollaborators(user.companyId);
}

export function getCollaboratorsForTable(companyId: string, page: number = 1) {
  return unstable_cache(
    async () => listCollaborators(companyId, page),
    [`collaborators:${companyId}:page:${page}`],
    {
      tags: [cacheTags.collaborators(companyId)],
    }
  )();
}