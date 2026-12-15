import { pageWindow } from "@/utils/parse-page";
import { db } from "@/db";
import { sectorTable, ticketTable, userTable } from "@/db/schema";
import { cacheTags } from "@/server/cache";

import { and, asc, count, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { requireServerUser } from "@/modules/auth/guards/require-server-user";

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

export async function listSectorsWithStats(companyId: string, page = 1) {
  const where = eq(sectorTable.companyId, companyId);

  const { rows, pagination } = await db.transaction(
    async (tx) => {
      const [{ total }] = await tx
        .select({ total: count() })
        .from(sectorTable)
        .where(where);
      const { offset, ...pagination } = pageWindow(page, total);
      const users = tx
        .select({ sectorId: userTable.sectorId, n: count().as("users_count") })
        .from(userTable)
        .where(
          and(eq(userTable.companyId, companyId), eq(userTable.isActive, true)),
        )
        .groupBy(userTable.sectorId)
        .as("users_by_sector");
      const tickets = tx
        .select({
          sectorId: ticketTable.sectorId,
          n: count().as("tickets_count"),
        })
        .from(ticketTable)
        .where(eq(ticketTable.companyId, companyId))
        .groupBy(ticketTable.sectorId)
        .as("tickets_by_sector");
      const rows = await tx
        .select({
          id: sectorTable.id,
          name: sectorTable.name,
          createdAt: sectorTable.createdAt,
          usersCount: sql<number>`coalesce(${users.n}, 0)::int`,
          ticketsCount: sql<number>`coalesce(${tickets.n}, 0)::int`,
        })
        .from(sectorTable)
        .leftJoin(users, eq(users.sectorId, sectorTable.id))
        .leftJoin(tickets, eq(tickets.sectorId, sectorTable.id))
        .where(where)
        .orderBy(asc(sectorTable.name), asc(sectorTable.id))
        .limit(pagination.pageSize)
        .offset(offset);
      return { rows, pagination };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );

  return {
    rows,
    ...pagination,
  };
}

export async function getSectors() {
  const user = await requireServerUser();
  return listSectorsWithStats(user.companyId);
}

export async function getSectorsForTable(companyId: string, page: number = 1) {
  "use cache";
  cacheTag(cacheTags.sectors(companyId));
  cacheLife("minutes");

  return listSectorsWithStats(companyId, page);
}
