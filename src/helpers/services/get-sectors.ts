import { db } from "@/db";
import { sectorTable, ticketTable, userTable } from "@/db/schema";

import { eq, sql, and } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { requireServerUser } from "../server/user/require-server-user";

export async function listSectors(companyId: string) {
  return db.query.sectorTable.findMany({
    where: eq(sectorTable.companyId, companyId),
    orderBy: [sectorTable.name],
    with: {
      company: true,
    },
  });
}

export async function listSectorsWithStats(companyId: string) {
  const rows = await db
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
    .where(eq(sectorTable.companyId, companyId))
    .groupBy(sectorTable.id);

  return rows;
}
export async function getSectors() {
  const user = await requireServerUser();
  return listSectorsWithStats(user.companyId);
}
export function getSectorsForTable(companyId: string) {
  return unstable_cache(
    async () => {
      return listSectorsWithStats(companyId);
    },
    [`sectors:${companyId}`],
    {
      tags: [`sectors:${companyId}`],
    }
  )();
}
