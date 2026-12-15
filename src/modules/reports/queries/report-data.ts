import { ticketTimeline, type MetricsDatabase } from "@/modules/tickets/queries/ticket-timeline";
import { eligibleTechnician } from "@/modules/collaborators/queries/eligibility";
import {
  roleTable,
  sectorTable,
  ticketAssignmentTable,
  ticketTable,
  userTable,
} from "@/db/schema";
import { and, asc, count, eq, gte, inArray, lt, or, sql, type SQL } from "drizzle-orm";
import {
  ReportsAgingBucket,
  ReportsData,
  ReportsFilters,
  ReportsFilterOptions,
  ReportsOldestTicket,
  ReportsResolutionTrendPoint,
  ReportsSectorItem,
  ReportsStatusItem,
  ReportsSummary,
  ReportsTechnicianPerformance,
} from "../types/reports-types";

function resolveDateRange({ from, to }: ReportsFilters) {
  // Convert local midnights to UTC after calendar arithmetic, including DST changes.
  const midnight = (day: SQL) =>
    sql`(${day})::timestamp AT TIME ZONE 'America/Sao_Paulo' AT TIME ZONE 'UTC'`;
  return {
    start: midnight(sql`${from}::date`),
    end: midnight(sql`${to}::date + 1`),
    prevStart: midnight(sql`${from}::date - (${to}::date - ${from}::date + 1)`),
  };
}

function periodConditions(start: SQL, end: SQL) {
  const created = and(gte(ticketTable.createdAt, start), lt(ticketTable.createdAt, end));
  // Reopening clears finishedAt. Only the latest active completion counts.
  const resolved = and(
    eq(ticketTable.status, "DONE"),
    gte(ticketTable.finishedAt, start),
    lt(ticketTable.finishedAt, end),
  );
  return { created, resolved };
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
  db: MetricsDatabase,
  companyId: string,
  start: SQL,
  end: SQL,
  prevStart: SQL,
  filters: ReportsFilters,
) {
  const { created, resolved } = periodConditions(start, end);
  const previous = periodConditions(prevStart, start);
  const [row] = await db
    .select({
      low: sql<number>`COUNT(*) FILTER (WHERE ${created} AND ${ticketTable.priority} = 'low')::int`,
      medium: sql<number>`COUNT(*) FILTER (WHERE ${created} AND ${ticketTable.priority} = 'medium')::int`,
      high: sql<number>`COUNT(*) FILTER (WHERE ${created} AND ${ticketTable.priority} = 'high')::int`,
      totalCreated: sql<number>`COUNT(*) FILTER (WHERE ${created})::int`,
      totalOpen: sql<number>`COUNT(*) FILTER (WHERE ${created} AND ${ticketTable.status} = 'OPEN')::int`,
      totalInProgress: sql<number>`COUNT(*) FILTER (WHERE ${created} AND ${ticketTable.status} = 'IN_PROGRESS')::int`,
      totalResolved: sql<number>`COUNT(*) FILTER (WHERE ${resolved})::int`,
      avgResolutionHours: sql<number>`COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600) FILTER (WHERE ${resolved})::numeric, 2), 0)`,
      p50ResolutionHours: sql<number>`COALESCE(ROUND((PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600) FILTER (WHERE ${resolved}))::numeric, 2), 0)`,
      p90ResolutionHours: sql<number>`COALESCE(ROUND((PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600) FILTER (WHERE ${resolved}))::numeric, 2), 0)`,
      prevCreated: sql<number>`COUNT(*) FILTER (WHERE ${previous.created})::int`,
      prevResolved: sql<number>`COUNT(*) FILTER (WHERE ${previous.resolved})::int`,
      prevAvg: sql<number>`COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600) FILTER (WHERE ${previous.resolved})::numeric, 2), 0)`,
      prevP90: sql<number>`COALESCE(ROUND((PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600) FILTER (WHERE ${previous.resolved}))::numeric, 2), 0)`,
    })
    .from(ticketTable)
    .where(and(buildStaticFilterConditions(companyId, filters), or(created, resolved, previous.created, previous.resolved)));

  return {
    previousSummary: {
      totalCreated: Number(row.prevCreated),
      totalResolved: Number(row.prevResolved),
      avgResolutionHours: Number(row.prevAvg),
      p90ResolutionHours: Number(row.prevP90),
    },
    priorities: [
      { priority: "low", count: Number(row.low) },
      { priority: "medium", count: Number(row.medium) },
      { priority: "high", count: Number(row.high) },
    ].filter(item => item.count > 0),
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

export async function getReportFilterOptions(
  db: MetricsDatabase,
  companyId: string,
): Promise<ReportsFilterOptions> {
  const [sectors, technicians] = await Promise.all([
    db
      .select({ id: sectorTable.id, name: sectorTable.name })
      .from(sectorTable)
      .where(eq(sectorTable.companyId, companyId))
      .orderBy(asc(sectorTable.name)),
    db
      .select({ id: userTable.id, name: userTable.name })
      .from(userTable)
      .innerJoin(roleTable, eq(userTable.roleId, roleTable.id))
      .where(eligibleTechnician(companyId))
      .orderBy(asc(userTable.name)),
  ]);
  return { sectors, technicians };
}

export async function getReportsData(
  db: MetricsDatabase,
  companyId: string,
  filters: ReportsFilters,
  cachedOptions?: Promise<ReportsFilterOptions>,
): Promise<ReportsData> {
  const { start, end, prevStart } = resolveDateRange(filters);
  const { created, resolved } = periodConditions(start, end);
  const staticWhere = buildStaticFilterConditions(companyId, filters);
  const currentWhere = and(staticWhere, created);
  const resolvedWhere = and(staticWhere, resolved);

  const [
    { priorities, previousSummary, ...currentSummary },
    timeline,
    sectorRows,
    technicianRows,
    resolutionTrendRows,
    agingRows,
    oldestTicketRows,
    filterOptions,
  ] = await Promise.all([
    queryPeriodSummary(db, companyId, start, end, prevStart, filters),
    ticketTimeline(db, currentWhere, resolvedWhere),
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
        id: userTable.id,
        name: userTable.name,
        assigned: sql<number>`COUNT(*) FILTER (WHERE ${created})::int`,
        assignedDone: sql<number>`COUNT(*) FILTER (WHERE ${created} AND ${ticketTable.status} = 'DONE')::int`,
        inProgress: sql<number>`COUNT(${ticketAssignmentTable.ticketId}) FILTER (WHERE ${created} AND ${ticketTable.status} = 'IN_PROGRESS')::int`,
        resolved: sql<number>`COUNT(${ticketAssignmentTable.ticketId}) FILTER (WHERE ${resolved})::int`,
        avgResolutionHours: sql<number | null>`ROUND(AVG(EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600) FILTER (WHERE ${resolved})::numeric, 2)`,
      })
      .from(ticketAssignmentTable)
      .innerJoin(userTable, eq(ticketAssignmentTable.userId, userTable.id))
      .innerJoin(ticketTable, eq(ticketAssignmentTable.ticketId, ticketTable.id))
      .where(and(staticWhere, or(created, resolved)))
      .groupBy(userTable.id, userTable.name),
    db
      .select({
        period: sql<string>`TO_CHAR(DATE_TRUNC('week', ${ticketTable.finishedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo'), 'YYYY-MM-DD')`,
        avgHours: sql<number>`COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600)::numeric, 2), 0)`,
      })
      .from(ticketTable)
      .where(resolvedWhere)
      .groupBy(
        sql`DATE_TRUNC('week', ${ticketTable.finishedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo')`,
      )
      .orderBy(
        sql`DATE_TRUNC('week', ${ticketTable.finishedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo')`,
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
    cachedOptions ?? getReportFilterOptions(db, companyId),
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

  // DONE here describes tickets created in this period, including later completions.
  const statuses: ReportsStatusItem[] = [
    { status: "OPEN", count: summary.totalOpen },
    { status: "IN_PROGRESS", count: summary.totalInProgress },
    { status: "DONE", count: summary.totalCreated - summary.totalOpen - summary.totalInProgress },
  ].filter(item => item.count > 0);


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
        resolutionRate: assigned > 0 ? Math.round((Number(t.assignedDone) / assigned) * 100) : null,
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
    range: { from: filters.from, to: filters.to },
    summary,
    timeline,
    sectors,
    statuses,
    priorities,
    technicians,
    resolutionTrend,
    aging,
    oldestTickets,
    filterOptions,
  };
}
