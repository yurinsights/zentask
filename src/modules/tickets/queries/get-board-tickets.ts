import "server-only";
import { inCompany } from "@/server/tenant-scope";
import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { desc, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "@/server/cache";

const DONE_BOARD_LIMIT = 50;

export async function getCachedBoardTickets(companyId: string) {
  "use cache";
  cacheTag(cacheTags.tickets(companyId));
  cacheLife("minutes");

  const ticketRelations = {
    company: {
      columns: { name: true },
    },
    sector: {
      columns: { name: true },
    },
    createdBy: {
      columns: { id: true, name: true },
    },
    assignments: {
      with: {
        user: {
          columns: { id: true, name: true },
        },
      },
    },
  } as const;

  const [activeTickets, doneTickets] = await Promise.all([
    db.query.ticketTable.findMany({
      with: ticketRelations,
      where: inCompany(ticketTable, companyId,
        inArray(ticketTable.status, ["OPEN", "IN_PROGRESS"]),
      ),
      orderBy: desc(ticketTable.createdAt),
      limit: 200,
    }),
    db.query.ticketTable.findMany({
      with: ticketRelations,
      where: inCompany(ticketTable, companyId,
        eq(ticketTable.status, "DONE"),
      ),
      orderBy: [desc(ticketTable.finishedAt), desc(ticketTable.createdAt)],
      limit: DONE_BOARD_LIMIT,
    }),
  ]);

  return [...activeTickets, ...doneTickets];
}
