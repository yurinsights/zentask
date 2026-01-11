import { db } from "@/db";
import { getServerUser } from "../server/user/get-server-user";
import { sectorTable } from "@/db/schema";

import { eq } from "drizzle-orm";

export async function listSectors(companyId: string) {
  return db.query.sectorTable.findMany({
    where: eq(sectorTable.companyId, companyId),

    with: {
      company: true,
    },
  });
}
export async function getSectors() {
  const user = await getServerUser();

  return listSectors(user.companyId);
}
