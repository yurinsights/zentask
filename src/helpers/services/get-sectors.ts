import { db } from "@/db";
import { getServerUser } from "../server/user/get-server-user";
import { sectorTable } from "@/db/schema";

import { sql, eq } from "drizzle-orm";

export async function listSectors(companyId: string) {
  return db.query.sectorTable.findMany({
    where: eq(sectorTable.companyId, companyId),

    extras: {
      usersCount: sql<number>`
        (select count(*) from users where users.sector_id = ${sectorTable.id})
      `.as("users_count"),

      ticketsCount: sql<number>`
        (select count(*) from tickets where tickets.sector_id = ${sectorTable.id})
      `.as("tickets_count"),
    },

    with: {
      company: true,
    },
  });
}

export async function getSectors() {
  const user = await getServerUser();

  return listSectors(user.companyId);
}
