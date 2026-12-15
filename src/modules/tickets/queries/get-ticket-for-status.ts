import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { inCompany } from "@/server/tenant-scope";

export function getTicketForStatus(companyId: string, ticketId: string) {
  return db.query.ticketTable.findFirst({
    where: inCompany(ticketTable, companyId, eq(ticketTable.id, ticketId)),
    with: { assignments: { columns: { userId: true } } },
    columns: { id: true, companyId: true, status: true, createdById: true },
  });
}
