import { ticketTable } from "@/db/schema";
import { ticketTimeline, type MetricsDatabase } from "@/modules/tickets/queries/ticket-timeline";
import { and, eq, sql } from "drizzle-orm";
import type { TimelineFilter } from "../types/dashboard-types";

const calendar = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
});

export function dashboardPeriod(raw: string | string[] | undefined, now = new Date()) {
  const filter: TimelineFilter = raw === "yearly" ? "yearly" : "monthly";
  const parts = calendar.formatToParts(now);
  const year = parts.find(part => part.type === "year")!.value;
  const month = filter === "yearly" ? "01" : parts.find(part => part.type === "month")!.value;
  return { filter, start: `${year}-${month}-01` };
}

export type DashboardPeriod = ReturnType<typeof dashboardPeriod>;

export function getTimelineData(
  db: MetricsDatabase,
  companyId: string,
  { filter, start }: DashboardPeriod,
) {
  // Ticket timestamps store UTC without a zone. Convert the calendar bounds, not the indexed columns.
  const localStart = sql`${start}::timestamp`;
  const duration = filter === "monthly" ? sql`interval '1 month'` : sql`interval '1 year'`;
  const lower = sql`${localStart} AT TIME ZONE 'America/Sao_Paulo' AT TIME ZONE 'UTC'`;
  const upper = sql`(${localStart} + ${duration}) AT TIME ZONE 'America/Sao_Paulo' AT TIME ZONE 'UTC'`;
  const company = eq(ticketTable.companyId, companyId);
  const inPeriod = (column: typeof ticketTable.createdAt | typeof ticketTable.finishedAt) =>
    sql`${column} >= ${lower} AND ${column} < ${upper}`;
  return ticketTimeline(
    db,
    and(company, inPeriod(ticketTable.createdAt)),
    and(company, eq(ticketTable.status, "DONE"), inPeriod(ticketTable.finishedAt)),
    filter === "yearly",
  );
}
