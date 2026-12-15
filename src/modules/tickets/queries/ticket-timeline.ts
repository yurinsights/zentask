import { ticketTable } from "@/db/schema";
import { count, sql, type SQL } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

export type MetricsDatabase = Pick<PgDatabase<PgQueryResultHKT>, "select">;

export async function ticketTimeline(
  db: MetricsDatabase,
  createdWhere: SQL | undefined,
  resolvedWhere: SQL | undefined,
  monthlyBuckets = false,
) {
  function series(column: typeof ticketTable.createdAt | typeof ticketTable.finishedAt, where: SQL | undefined) {
    const local = sql`${column} AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo'`;
    const bucket = monthlyBuckets
      ? sql<string>`TO_CHAR(${local}, 'YYYY-MM')`
      : sql<string>`TO_CHAR(${local}, 'YYYY-MM-DD')`;
    return db.select({ date: bucket, total: count() }).from(ticketTable).where(where).groupBy(bucket);
  }

  const [created, resolved] = await Promise.all([
    series(ticketTable.createdAt, createdWhere),
    series(ticketTable.finishedAt, resolvedWhere),
  ]);
  const points = new Map<string, { date: string; created: number; resolved: number }>();
  for (const { date, total } of created) {
    points.set(date, { date, created: total, resolved: 0 });
  }
  for (const { date, total } of resolved) {
    points.set(date, { date, created: points.get(date)?.created ?? 0, resolved: total });
  }
  return Array.from(points.values()).sort((a, b) => a.date.localeCompare(b.date));
}
