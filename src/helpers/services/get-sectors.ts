import { db } from "@/db";
import { sectorTable, ticketTable, userTable } from "@/db/schema";

import { eq, sql, and, count } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { requireServerUser } from "../server/user/require-server-user";

const PAGE_SIZE = 10;

export async function listSectors(companyId: string) {
  return db.query.sectorTable.findMany({
    where: eq(sectorTable.companyId, companyId),
    orderBy: [sectorTable.name],
    with: {
      company: true,
    },
  });
}

export async function listSectorsWithStats(
  companyId: string,
  page = 1,
) {
  const offset = (page - 1) * PAGE_SIZE;

  const where = eq(sectorTable.companyId, companyId);

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: sectorTable.id,
        name: sectorTable.name,
        createdAt: sectorTable.createdAt,

        usersCount: sql<number>`count(distinct ${userTable.id})`.mapWith(Number),

        ticketsCount: sql<number>`count(distinct ${ticketTable.id})`.mapWith(Number),
      })
      .from(sectorTable)
      .leftJoin(
        userTable,
        and(eq(userTable.sectorId, sectorTable.id), eq(userTable.isActive, true))
      )
      .leftJoin(ticketTable, eq(ticketTable.sectorId, sectorTable.id))
      .where(where)
      .groupBy(sectorTable.id)
      .orderBy(sql`name`)
      .limit(PAGE_SIZE)
      .offset(offset),
    db.select({ total: count() }).from(sectorTable).where(where),
  ]);

  return {
    rows,
    total: Number(total),
    page,
    pageSize: PAGE_SIZE,
    pageCount: Math.ceil(Number(total) / PAGE_SIZE),
  };
}

export async function getSectors() {
  const user = await requireServerUser();
  return listSectorsWithStats(user.companyId);
}

export function getSectorsForTable(companyId: string, page: number = 1) {
  return unstable_cache(
    async () => {
      return listSectorsWithStats(companyId, page);
    },
    [`sectors:${companyId}:page:${page}`],
    {
      tags: [`sectors:${companyId}`],
    }
  )();
}
