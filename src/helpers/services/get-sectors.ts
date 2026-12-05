import { db } from "@/db";
import { sectorTable, ticketTable, userTable } from "@/db/schema";
import { cacheTags } from "@/lib/cache-tags";

import { asc, count, eq, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { requireServerUser } from "../server/user/require-server-user";

const PAGE_SIZE = 10;

export async function listSectors(companyId: string) {
  return db.query.sectorTable.findMany({
    where: eq(sectorTable.companyId, companyId),
    orderBy: [sectorTable.name],
    columns: {
      id: true,
      name: true,
      companyId: true,
      createdAt: true,
    },
  });
}

export async function listSectorsWithStats(
  companyId: string,
  page = 1,
) {
  const safePage = Math.max(1, Math.floor(page));
  const offset = (safePage - 1) * PAGE_SIZE;

  const where = eq(sectorTable.companyId, companyId);

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: sectorTable.id,
        name: sectorTable.name,
        createdAt: sectorTable.createdAt,
        usersCount: sql<number>`(
          SELECT count(*)::int
          FROM ${userTable}
          WHERE ${userTable.sectorId} = ${sectorTable.id}
            AND ${userTable.companyId} = ${companyId}
            AND ${userTable.isActive} = true
        )`,
        ticketsCount: sql<number>`(
          SELECT count(*)::int
          FROM ${ticketTable}
          WHERE ${ticketTable.sectorId} = ${sectorTable.id}
            AND ${ticketTable.companyId} = ${companyId}
        )`,
      })
      .from(sectorTable)
      .where(where)
      .orderBy(asc(sectorTable.name))
      .limit(PAGE_SIZE)
      .offset(offset),
    db.select({ total: count() }).from(sectorTable).where(where),
  ]);

  return {
    rows,
    total: Number(total),
    page: safePage,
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
      tags: [cacheTags.sectors(companyId)],
    }
  )();
}
