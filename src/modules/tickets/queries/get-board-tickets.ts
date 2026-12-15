import "server-only";
import type { TicketStatus } from "../rules/status";
import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { and, count, desc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "@/server/cache";

export type BoardCursor = { time: string; id: string };

export async function getBoardColumn(
  companyId: string,
  status: TicketStatus,
  cursor?: BoardCursor,
) {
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

  const scope = and(
    eq(ticketTable.companyId, companyId),
    eq(ticketTable.status, status),
  );
  const time =
    status === "DONE"
      ? sql`coalesce(${ticketTable.finishedAt}, ${ticketTable.createdAt})`
      : sql`${ticketTable.createdAt}`;
  const limit = 50;
  return db.transaction(
    async (tx) => {
      const [{ total }] = await tx
        .select({ total: count() })
        .from(ticketTable)
        .where(scope);
      const rows = await tx.query.ticketTable.findMany({
        with: ticketRelations,
        // Keep PostgreSQL's microseconds for tied timestamps across pages.
        extras: { cursorTime: sql<string>`${time}::text`.as("cursor_time") },
        where: and(
          scope,
          cursor
            ? sql`(${time}, ${ticketTable.id}) < (${cursor.time}::timestamp, ${cursor.id})`
            : undefined,
        ),
        orderBy: [desc(time), desc(ticketTable.id)],
        limit: limit + 1,
      });
      const tickets = rows.slice(0, limit);
      const last = tickets.at(-1);
      const next =
        rows.length > limit && last
          ? { time: last.cursorTime, id: last.id }
          : null;
      return { tickets, total, next };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}
