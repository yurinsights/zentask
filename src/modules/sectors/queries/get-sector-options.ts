import "server-only";
import { inCompany } from "@/server/tenant-scope";
import { db } from "@/db";
import { sectorTable } from "@/db/schema";

export function getSectorOptions(companyId: string) {
  return db.query.sectorTable.findMany({
    where: inCompany(sectorTable, companyId),
    orderBy: [sectorTable.name],
    columns: {
      id: true,
      name: true,
    },
  });
}
