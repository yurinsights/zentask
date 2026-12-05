import { db } from "@/db";
import {
  ticketTable,
  ticketAssignmentTable,
  userTable,
  sectorTable,
} from "@/db/schema";

import { and, eq, count, sql, inArray } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { cacheTags } from "@/lib/cache-tags";

import {
  DashboardData,
  TicketStatusData,
  TicketPriorityData,
  CollaboratorProductivityData,
  SectorTicketsData,
  TimelineData,
  ResolutionTimeData,
} from "./dashboard-types";

type TimelineFilter = "monthly" | "yearly";

export async function getDashboardData(
  companyId: string,
  timelineFilter: TimelineFilter = "yearly",
): Promise<DashboardData> {
  const [
    ticketStatusData,
    ticketPriorityData,
    collaboratorProductivityData,
    sectorTicketsData,
    timelineData,
    resolutionTimeData,
    avgResolutionTime,
  ] = await Promise.all([
    getTicketStatusData(companyId),
    getTicketPriorityData(companyId),
    getCollaboratorProductivityData(companyId),
    getSectorTicketsData(companyId),
    getTimelineData(companyId, timelineFilter),
    getResolutionTimeData(companyId),
    getGlobalAvgResolutionTime(companyId),
  ]);

  const totalTickets = ticketStatusData.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  const openTickets =
    ticketStatusData.find((item) => item.status === "OPEN")?.count ?? 0;

  const completedTickets =
    ticketStatusData.find((item) => item.status === "DONE")?.count ?? 0;

  return {
    ticketStatus: ticketStatusData,
    ticketPriorities: ticketPriorityData,
    collaboratorProductivity: collaboratorProductivityData,
    sectorTickets: sectorTicketsData,
    timeline: timelineData,
    resolutionTime: resolutionTimeData,
    totalTickets,
    openTickets,
    completedTickets,
    avgResolutionTime,
  };
}

async function getTicketStatusData(
  companyId: string,
): Promise<TicketStatusData[]> {
  const result = await db
    .select({
      status: ticketTable.status,
      count: count(ticketTable.id),
    })
    .from(ticketTable)
    .where(eq(ticketTable.companyId, companyId))
    .groupBy(ticketTable.status);

  return result.map((item) => ({
    status: item.status,
    count: Number(item.count),
  }));
}

async function getTicketPriorityData(
  companyId: string,
): Promise<TicketPriorityData[]> {
  const result = await db
    .select({
      priority: ticketTable.priority,
      count: count(ticketTable.id),
    })
    .from(ticketTable)
    .where(eq(ticketTable.companyId, companyId))
    .groupBy(ticketTable.priority);

  return result.map((item) => ({
    priority: item.priority,
    count: Number(item.count),
  }));
}

async function getCollaboratorProductivityData(
  companyId: string,
): Promise<CollaboratorProductivityData[]> {
  const result = await db
    .select({
      userName: userTable.name,
      assigned: count(ticketAssignmentTable.ticketId),
      resolved: sql<number>`COUNT(${ticketAssignmentTable.ticketId}) FILTER (WHERE ${ticketTable.status} = 'DONE')::int`,
    })
    .from(ticketAssignmentTable)
    .innerJoin(userTable, eq(ticketAssignmentTable.userId, userTable.id))
    .innerJoin(ticketTable, eq(ticketAssignmentTable.ticketId, ticketTable.id))
    .where(eq(ticketTable.companyId, companyId))
    .groupBy(ticketAssignmentTable.userId, userTable.name);

  return result.map((item) => ({
    name: item.userName,
    assigned: Number(item.assigned),
    resolved: Number(item.resolved),
  }));
}

async function getSectorTicketsData(
  companyId: string,
): Promise<SectorTicketsData[]> {
  const result = await db
    .select({
      sectorName: sectorTable.name,
      status: ticketTable.status,
      count: count(ticketTable.id),
    })
    .from(ticketTable)
    .innerJoin(sectorTable, eq(ticketTable.sectorId, sectorTable.id))
    .where(
      and(
        eq(ticketTable.companyId, companyId),
        inArray(ticketTable.status, ["OPEN", "IN_PROGRESS", "DONE"]),
      ),
    )
    .groupBy(sectorTable.name, ticketTable.status);

  const sectorMap = new Map<string, SectorTicketsData>();

  result.forEach((item) => {
    if (!sectorMap.has(item.sectorName)) {
      sectorMap.set(item.sectorName, {
        sector: item.sectorName,
        open: 0,
        inProgress: 0,
        done: 0,
      });
    }

    const sector = sectorMap.get(item.sectorName)!;

    switch (item.status) {
      case "OPEN":
        sector.open = Number(item.count);
        break;
      case "IN_PROGRESS":
        sector.inProgress = Number(item.count);
        break;
      case "DONE":
        sector.done = Number(item.count);
        break;
    }
  });

  return Array.from(sectorMap.values());
}

async function getTimelineData(
  companyId: string,
  filter: TimelineFilter = "monthly",
): Promise<TimelineData[]> {
  const yearStartSql = sql`DATE_TRUNC('year', NOW() AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'America/Sao_Paulo'`;

  const dateFilter =
    filter === "monthly"
      ? sql`${ticketTable.createdAt} >= NOW() - INTERVAL '30 days'`
      : sql`${ticketTable.createdAt} >= ${yearStartSql}`;

  const resolvedDateFilter =
    filter === "monthly"
      ? sql`${ticketTable.finishedAt} >= NOW() - INTERVAL '30 days'`
      : sql`${ticketTable.finishedAt} >= ${yearStartSql}`;

  const [createdResult, resolvedResult] = await Promise.all([
    db
      .select({
        day:
          filter === "monthly"
            ? sql<string>`DATE(${ticketTable.createdAt} AT TIME ZONE 'America/Sao_Paulo')`
            : sql<string>`TO_CHAR(${ticketTable.createdAt} AT TIME ZONE 'America/Sao_Paulo','YYYY-MM')`,
        count: count(ticketTable.id),
      })
      .from(ticketTable)
      .where(and(eq(ticketTable.companyId, companyId), dateFilter))
      .groupBy(
        filter === "monthly"
          ? sql`DATE(${ticketTable.createdAt} AT TIME ZONE 'America/Sao_Paulo')`
          : sql`TO_CHAR(${ticketTable.createdAt} AT TIME ZONE 'America/Sao_Paulo','YYYY-MM')`,
      ),
    db
      .select({
        day:
          filter === "monthly"
            ? sql<string>`DATE(${ticketTable.finishedAt} AT TIME ZONE 'America/Sao_Paulo')`
            : sql<string>`TO_CHAR(${ticketTable.finishedAt} AT TIME ZONE 'America/Sao_Paulo','YYYY-MM')`,
        count: count(ticketTable.id),
      })
      .from(ticketTable)
      .where(
        and(
          eq(ticketTable.companyId, companyId),
          sql`${ticketTable.finishedAt} IS NOT NULL`,
          resolvedDateFilter,
        ),
      )
      .groupBy(
        filter === "monthly"
          ? sql`DATE(${ticketTable.finishedAt} AT TIME ZONE 'America/Sao_Paulo')`
          : sql`TO_CHAR(${ticketTable.finishedAt} AT TIME ZONE 'America/Sao_Paulo','YYYY-MM')`,
      ),
  ]);

  const map = new Map<string, TimelineData>();

  createdResult.forEach((item) => {
    map.set(item.day, {
      date: item.day,
      created: Number(item.count),
      resolved: 0,
    });
  });

  resolvedResult.forEach((item) => {
    const existing = map.get(item.day);

    if (existing) {
      existing.resolved = Number(item.count);
    } else {
      map.set(item.day, {
        date: item.day,
        created: 0,
        resolved: Number(item.count),
      });
    }
  });

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

async function getResolutionTimeData(
  companyId: string,
): Promise<ResolutionTimeData[]> {
  const result = await db
    .select({
      period: sql<string>`DATE_TRUNC('week', ${ticketTable.finishedAt})`,
      avgTime: sql<number>`AVG(EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600)`,
    })
    .from(ticketTable)
    .where(
      and(
        eq(ticketTable.companyId, companyId),
        sql`${ticketTable.finishedAt} IS NOT NULL`,
      ),
    )
    .groupBy(sql`DATE_TRUNC('week', ${ticketTable.finishedAt})`)
    .orderBy(sql`DATE_TRUNC('week', ${ticketTable.finishedAt})`);

  return result.map((item) => ({
    period: item.period,
    avgTime: Math.round(Number(item.avgTime) * 100) / 100,
  }));
}

async function getGlobalAvgResolutionTime(companyId: string): Promise<number> {
  const [row] = await db
    .select({
      avgTime: sql<number>`COALESCE(AVG(EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600), 0)`,
    })
    .from(ticketTable)
    .where(
      and(
        eq(ticketTable.companyId, companyId),
        eq(ticketTable.status, "DONE"),
        sql`${ticketTable.finishedAt} IS NOT NULL`,
      ),
    );

  return Math.round(Number(row?.avgTime ?? 0) * 100) / 100;
}

export const getCachedDashboardData = (
  companyId: string,
  timelineFilter: TimelineFilter = "monthly",
) =>
  unstable_cache(
    async () => getDashboardData(companyId, timelineFilter),
    [`dashboard:${companyId}:${timelineFilter}`],
    {
      tags: [cacheTags.dashboard(companyId)],
      revalidate: 120,
    },
  )();
