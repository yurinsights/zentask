import { db } from "@/db";
import {
  roleTable,
  sectorTable,
  ticketAssignmentTable,
  ticketTable,
  userTable,
} from "@/db/schema";
import { cacheTags } from "@/lib/cache-tags";
import { and, asc, count, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import {
  ReportsAgingBucket,
  ReportsData,
  ReportsFilters,
  ReportsOldestTicket,
  ReportsPriorityItem,
  ReportsResolutionTrendPoint,
  ReportsSectorItem,
  ReportsStatusItem,
  ReportsSummary,
  ReportsTechnicianPerformance,
  ReportsTimelinePoint,
} from "./reports-types";

function resolveDateRange(filters: ReportsFilters): {
  start: Date;
  end: Date;
  prevStart: Date;
  prevEnd: Date;
} {
  const now = new Date();
  let end = new Date(now);
  let start: Date;

  if (filters.period === "custom" && filters.from && filters.to) {
    const parsedFrom = new Date(`${filters.from}T00:00:00`);
    const parsedTo = new Date(`${filters.to}T23:59:59.999`);
    if (!Number.isNaN(parsedFrom.getTime()) && !Number.isNaN(parsedTo.getTime()) && parsedFrom <= parsedTo) {
      start = parsedFrom;
      end = parsedTo;
    } else {
      start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  } else {
    const days =
      filters.period === "7d" ? 7 : filters.period === "90d" ? 90 : 30;
    start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  }

  const durationMs = Math.max(end.getTime() - start.getTime(), 24 * 60 * 60 * 1000);
  const prevEnd = new Date(start.getTime());
  const prevStart = new Date(start.getTime() - durationMs);

  return { start, end, prevStart, prevEnd };
}

function buildTicketConditions(
  companyId: string,
  start: Date,
  end: Date,
  filters: ReportsFilters,
) {
  const conditions = [
    eq(ticketTable.companyId, companyId),
    gte(ticketTable.createdAt, start),
    lt(ticketTable.createdAt, end),
  ];

  if (filters.sectorId) {
    conditions.push(eq(ticketTable.sectorId, filters.sectorId));
  }
  if (filters.priority) {
    conditions.push(eq(ticketTable.priority, filters.priority));
  }
  if (filters.technicianId) {
    conditions.push(
      sql`EXISTS (
        SELECT 1 FROM ${ticketAssignmentTable} ta_filter
        WHERE ta_filter.ticket_id = ${ticketTable.id}
          AND ta_filter.user_id = ${filters.technicianId}
      )`,
    );
  }

  return and(...conditions);
}

function buildStaticFilterConditions(companyId: string, filters: ReportsFilters) {
  const conditions = [eq(ticketTable.companyId, companyId)];

  if (filters.sectorId) {
    conditions.push(eq(ticketTable.sectorId, filters.sectorId));
  }
  if (filters.priority) {
    conditions.push(eq(ticketTable.priority, filters.priority));
  }
  if (filters.technicianId) {
    conditions.push(
      sql`EXISTS (
        SELECT 1 FROM ${ticketAssignmentTable} ta_filter
        WHERE ta_filter.ticket_id = ${ticketTable.id}
          AND ta_filter.user_id = ${filters.technicianId}
      )`,
    );
  }

  return and(...conditions);
}

async function queryPeriodSummary(
  companyId: string,
  start: Date,
  end: Date,
  filters: ReportsFilters,
) {
  const [row] = await db
    .select({
      totalCreated: sql<number>`COUNT(*)::int`,
      totalOpen: sql<number>`COUNT(*) FILTER (WHERE ${ticketTable.status} = 'OPEN')::int`,
      totalInProgress: sql<number>`COUNT(*) FILTER (WHERE ${ticketTable.status} = 'IN_PROGRESS')::int`,
      totalResolved: sql<number>`COUNT(*) FILTER (WHERE ${ticketTable.status} = 'DONE')::int`,
      avgResolutionHours: sql<number>`COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600) FILTER (WHERE ${ticketTable.status} = 'DONE' AND ${ticketTable.finishedAt} IS NOT NULL)::numeric, 2), 0)`,
      p50ResolutionHours: sql<number>`COALESCE(ROUND((PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600) FILTER (WHERE ${ticketTable.status} = 'DONE' AND ${ticketTable.finishedAt} IS NOT NULL))::numeric, 2), 0)`,
      p90ResolutionHours: sql<number>`COALESCE(ROUND((PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600) FILTER (WHERE ${ticketTable.status} = 'DONE' AND ${ticketTable.finishedAt} IS NOT NULL))::numeric, 2), 0)`,
    })
    .from(ticketTable)
    .where(buildTicketConditions(companyId, start, end, filters));

  return {
    totalCreated: Number(row?.totalCreated ?? 0),
    totalOpen: Number(row?.totalOpen ?? 0),
    totalInProgress: Number(row?.totalInProgress ?? 0),
    totalResolved: Number(row?.totalResolved ?? 0),
    avgResolutionHours: Number(row?.avgResolutionHours ?? 0),
    p50ResolutionHours: Number(row?.p50ResolutionHours ?? 0),
    p90ResolutionHours: Number(row?.p90ResolutionHours ?? 0),
  };
}

function calcPctDelta(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export async function getReportsData(
  companyId: string,
  filters: ReportsFilters,
): Promise<ReportsData> {
  const { start, end, prevStart, prevEnd } = resolveDateRange(filters);
  const currentWhere = buildTicketConditions(companyId, start, end, filters);
  const staticWhere = buildStaticFilterConditions(companyId, filters);

  const [
    currentSummary,
    previousSummary,
    createdTimeline,
    resolvedTimeline,
    sectorRows,
    statusRows,
    priorityRows,
    technicianRows,
    resolutionTrendRows,
    agingRows,
    oldestTicketRows,
    sectorOptions,
    technicianOptions,
  ] = await Promise.all([
    queryPeriodSummary(companyId, start, end, filters),
    queryPeriodSummary(companyId, prevStart, prevEnd, filters),
    db
      .select({
        day: sql<string>`DATE(${ticketTable.createdAt} AT TIME ZONE 'America/Sao_Paulo')`,
        count: count(ticketTable.id),
      })
      .from(ticketTable)
      .where(currentWhere)
      .groupBy(sql`DATE(${ticketTable.createdAt} AT TIME ZONE 'America/Sao_Paulo')`),
    db
      .select({
        day: sql<string>`DATE(${ticketTable.finishedAt} AT TIME ZONE 'America/Sao_Paulo')`,
        count: count(ticketTable.id),
      })
      .from(ticketTable)
      .where(
        and(
          staticWhere,
          sql`${ticketTable.finishedAt} IS NOT NULL`,
          gte(ticketTable.finishedAt, start),
          lt(ticketTable.finishedAt, end),
        ),
      )
      .groupBy(sql`DATE(${ticketTable.finishedAt} AT TIME ZONE 'America/Sao_Paulo')`),
    db
      .select({
        sectorName: sectorTable.name,
        status: ticketTable.status,
        count: count(ticketTable.id),
      })
      .from(ticketTable)
      .innerJoin(sectorTable, eq(ticketTable.sectorId, sectorTable.id))
      .where(currentWhere)
      .groupBy(sectorTable.name, ticketTable.status),
    db
      .select({
        status: ticketTable.status,
        count: count(ticketTable.id),
      })
      .from(ticketTable)
      .where(currentWhere)
      .groupBy(ticketTable.status),
    db
      .select({
        priority: ticketTable.priority,
        count: count(ticketTable.id),
      })
      .from(ticketTable)
      .where(currentWhere)
      .groupBy(ticketTable.priority),
    db
      .select({
        id: userTable.id,
        name: userTable.name,
        assigned: sql<number>`COUNT(${ticketAssignmentTable.ticketId})::int`,
        inProgress: sql<number>`COUNT(${ticketAssignmentTable.ticketId}) FILTER (WHERE ${ticketTable.status} = 'IN_PROGRESS')::int`,
        resolved: sql<number>`COUNT(${ticketAssignmentTable.ticketId}) FILTER (WHERE ${ticketTable.status} = 'DONE')::int`,
        avgResolutionHours: sql<number | null>`ROUND(AVG(EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600) FILTER (WHERE ${ticketTable.status} = 'DONE' AND ${ticketTable.finishedAt} IS NOT NULL)::numeric, 2)`,
      })
      .from(ticketAssignmentTable)
      .innerJoin(userTable, eq(ticketAssignmentTable.userId, userTable.id))
      .innerJoin(ticketTable, eq(ticketAssignmentTable.ticketId, ticketTable.id))
      .where(currentWhere)
      .groupBy(userTable.id, userTable.name),
    db
      .select({
        period: sql<string>`TO_CHAR(DATE_TRUNC('week', ${ticketTable.finishedAt} AT TIME ZONE 'America/Sao_Paulo'), 'YYYY-MM-DD')`,
        avgHours: sql<number>`COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600)::numeric, 2), 0)`,
      })
      .from(ticketTable)
      .where(
        and(
          currentWhere,
          eq(ticketTable.status, "DONE"),
          sql`${ticketTable.finishedAt} IS NOT NULL`,
        ),
      )
      .groupBy(
        sql`DATE_TRUNC('week', ${ticketTable.finishedAt} AT TIME ZONE 'America/Sao_Paulo')`,
      )
      .orderBy(
        sql`DATE_TRUNC('week', ${ticketTable.finishedAt} AT TIME ZONE 'America/Sao_Paulo')`,
      ),
    db
      .select({
        bucket: sql<"lt_24h" | "1_3d" | "3_7d" | "gt_7d">`
          CASE
            WHEN NOW() - ${ticketTable.createdAt} < INTERVAL '24 hours' THEN 'lt_24h'
            WHEN NOW() - ${ticketTable.createdAt} < INTERVAL '3 days' THEN '1_3d'
            WHEN NOW() - ${ticketTable.createdAt} < INTERVAL '7 days' THEN '3_7d'
            ELSE 'gt_7d'
          END
        `,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(ticketTable)
      .where(
        and(
          staticWhere,
          inArray(ticketTable.status, ["OPEN", "IN_PROGRESS"]),
        ),
      )
      .groupBy(sql`
        CASE
          WHEN NOW() - ${ticketTable.createdAt} < INTERVAL '24 hours' THEN 'lt_24h'
          WHEN NOW() - ${ticketTable.createdAt} < INTERVAL '3 days' THEN '1_3d'
          WHEN NOW() - ${ticketTable.createdAt} < INTERVAL '7 days' THEN '3_7d'
          ELSE 'gt_7d'
        END
      `),
    db
      .select({
        id: ticketTable.id,
        ticketNumber: ticketTable.ticketNumber,
        title: ticketTable.title,
        status: ticketTable.status,
        priority: ticketTable.priority,
        sectorName: sectorTable.name,
        createdAt: ticketTable.createdAt,
        ageHours: sql<number>`ROUND((EXTRACT(EPOCH FROM (NOW() - ${ticketTable.createdAt})) / 3600)::numeric, 1)`,
      })
      .from(ticketTable)
      .innerJoin(sectorTable, eq(ticketTable.sectorId, sectorTable.id))
      .where(
        and(
          staticWhere,
          inArray(ticketTable.status, ["OPEN", "IN_PROGRESS"]),
        ),
      )
      .orderBy(asc(ticketTable.createdAt))
      .limit(10),
    db
      .select({ id: sectorTable.id, name: sectorTable.name })
      .from(sectorTable)
      .where(eq(sectorTable.companyId, companyId))
      .orderBy(asc(sectorTable.name)),
    db
      .select({ id: userTable.id, name: userTable.name })
      .from(userTable)
      .innerJoin(roleTable, eq(userTable.roleId, roleTable.id))
      .where(
        and(
          eq(userTable.companyId, companyId),
          eq(roleTable.name, "technician"),
          eq(userTable.isActive, true),
        ),
      )
      .orderBy(asc(userTable.name)),
  ]);

  const summary: ReportsSummary = {
    ...currentSummary,
    deltas: {
      totalCreatedPct: calcPctDelta(
        currentSummary.totalCreated,
        previousSummary.totalCreated,
      ),
      totalResolvedPct: calcPctDelta(
        currentSummary.totalResolved,
        previousSummary.totalResolved,
      ),
      avgResolutionHoursDiff:
        currentSummary.totalResolved > 0 && previousSummary.totalResolved > 0
          ? Math.round(
              (currentSummary.avgResolutionHours -
                previousSummary.avgResolutionHours) *
                100,
            ) / 100
          : null,
      p90ResolutionHoursDiff:
        currentSummary.totalResolved > 0 && previousSummary.totalResolved > 0
          ? Math.round(
              (currentSummary.p90ResolutionHours -
                previousSummary.p90ResolutionHours) *
                100,
            ) / 100
          : null,
    },
  };

  const timelineMap = new Map<string, ReportsTimelinePoint>();
  createdTimeline.forEach((item) => {
    timelineMap.set(item.day, {
      date: item.day,
      created: Number(item.count),
      resolved: 0,
    });
  });
  resolvedTimeline.forEach((item) => {
    const existing = timelineMap.get(item.day);
    if (existing) {
      existing.resolved = Number(item.count);
    } else {
      timelineMap.set(item.day, {
        date: item.day,
        created: 0,
        resolved: Number(item.count),
      });
    }
  });
  const timeline = Array.from(timelineMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  const sectorMap = new Map<string, ReportsSectorItem>();
  sectorRows.forEach((item) => {
    if (!sectorMap.has(item.sectorName)) {
      sectorMap.set(item.sectorName, {
        sector: item.sectorName,
        open: 0,
        inProgress: 0,
        done: 0,
      });
    }
    const entry = sectorMap.get(item.sectorName)!;
    if (item.status === "OPEN") entry.open = Number(item.count);
    if (item.status === "IN_PROGRESS") entry.inProgress = Number(item.count);
    if (item.status === "DONE") entry.done = Number(item.count);
  });
  const sectors = Array.from(sectorMap.values());

  const statuses: ReportsStatusItem[] = statusRows.map((s) => ({
    status: s.status,
    count: Number(s.count),
  }));

  const priorities: ReportsPriorityItem[] = priorityRows.map((p) => ({
    priority: p.priority,
    count: Number(p.count),
  }));

  const technicians: ReportsTechnicianPerformance[] = technicianRows
    .map((t) => {
      const assigned = Number(t.assigned);
      const resolved = Number(t.resolved);
      return {
        id: t.id,
        name: t.name,
        assigned,
        inProgress: Number(t.inProgress),
        resolved,
        resolutionRate: assigned > 0 ? Math.round((resolved / assigned) * 100) : 0,
        avgResolutionHours:
          t.avgResolutionHours !== null ? Number(t.avgResolutionHours) : null,
      };
    })
    .sort((a, b) => {
      if (b.resolved !== a.resolved) return b.resolved - a.resolved;
      return (a.avgResolutionHours ?? Infinity) - (b.avgResolutionHours ?? Infinity);
    });

  const resolutionTrend: ReportsResolutionTrendPoint[] = resolutionTrendRows.map(
    (r) => ({
      period: r.period,
      avgHours: Number(r.avgHours),
    }),
  );

  const agingMap = new Map<ReportsAgingBucket["bucket"], number>();
  agingRows.forEach((r) => agingMap.set(r.bucket, Number(r.count)));
  const aging: ReportsAgingBucket[] = [
    { bucket: "lt_24h", label: "< 24h", count: agingMap.get("lt_24h") ?? 0 },
    { bucket: "1_3d", label: "1–3 dias", count: agingMap.get("1_3d") ?? 0 },
    { bucket: "3_7d", label: "3–7 dias", count: agingMap.get("3_7d") ?? 0 },
    { bucket: "gt_7d", label: "> 7 dias", count: agingMap.get("gt_7d") ?? 0 },
  ];

  const oldestTickets: ReportsOldestTicket[] = oldestTicketRows.map((t) => ({
    id: t.id,
    ticketNumber: t.ticketNumber,
    title: t.title,
    status: t.status,
    priority: t.priority,
    sectorName: t.sectorName,
    createdAt: t.createdAt.toISOString(),
    ageHours: Number(t.ageHours),
  }));

  return {
    range: {
      from: start.toISOString().slice(0, 10),
      to: end.toISOString().slice(0, 10),
    },
    summary,
    timeline,
    sectors,
    statuses,
    priorities,
    technicians,
    resolutionTrend,
    aging,
    oldestTickets,
    filterOptions: {
      sectors: sectorOptions,
      technicians: technicianOptions,
    },
  };
}

export function getCachedReportsData(
  companyId: string,
  filters: ReportsFilters,
) {
  const key = JSON.stringify({
    companyId,
    period: filters.period,
    from: filters.from ?? "",
    to: filters.to ?? "",
    sectorId: filters.sectorId ?? "",
    priority: filters.priority ?? "",
    technicianId: filters.technicianId ?? "",
  });

  return unstable_cache(
    async () => getReportsData(companyId, filters),
    [`reports:${key}`],
    {
      tags: [cacheTags.tickets(companyId), cacheTags.dashboard(companyId)],
      revalidate: 120,
    },
  )();
}
