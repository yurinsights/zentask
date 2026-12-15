import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type { z } from "zod";
import { companyTicketCounterTable, ticketTable } from "@/db/schema";
import type { inputSchema } from "./schemas/create-ticket";

export function insertTicket<T extends Record<string, unknown>>(
  database: PgDatabase<PgQueryResultHKT, T>,
  actor: { id: string; companyId: string },
  { title, description, priority, sectorId }: z.infer<typeof inputSchema>,
) {
  return database.transaction(async (tx) => {
    const [counter] = await tx
      .insert(companyTicketCounterTable)
      .values({ companyId: actor.companyId, lastSeq: 1 })
      .onConflictDoUpdate({
        target: companyTicketCounterTable.companyId,
        set: { lastSeq: sql`${companyTicketCounterTable.lastSeq} + 1` },
      })
      .returning({ lastSeq: companyTicketCounterTable.lastSeq });

    const ticketNumber = `TCKT-${counter.lastSeq}`;

    await tx.insert(ticketTable).values({
      id: randomUUID(),
      title,
      ticketNumber,
      description,
      companyId: actor.companyId,
      sectorId,
      status: "OPEN",
      createdById: actor.id,
      priority,
      createdAt: new Date(),
    });
    return ticketNumber;
  });
}
