import { getTimelineData, type DashboardPeriod } from "./dashboard-timeline";
import { db } from "@/db";
import {
  ticketTable,
  ticketAssignmentTable,
  userTable,
  sectorTable,
} from "@/db/schema";

import { and, eq, count, sql, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "@/server/cache";

import {
  DashboardData,
  TicketStatusData,
  TicketPriorityData,
  CollaboratorProductivityData,
  SectorTicketsData,
  ResolutionTimeData,
} from "../types/dashboard-types";

export async function getDashboardData(
  companyId: string,
  period: DashboardPeriod,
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
    getTimelineData(db, companyId, period),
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

async function getResolutionTimeData(
  companyId: string,
): Promise<ResolutionTimeData[]> {
  const result = await db
    .select({
      period: sql<string>`DATE_TRUNC('week', ${ticketTable.finishedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo')`,
      avgTime: sql<number>`AVG(EXTRACT(EPOCH FROM (${ticketTable.finishedAt} - ${ticketTable.createdAt})) / 3600)`,
    })
    .from(ticketTable)
    .where(
      and(
        eq(ticketTable.companyId, companyId),
        eq(ticketTable.status, "DONE"),
        sql`${ticketTable.finishedAt} IS NOT NULL`,
      ),
    )
    .groupBy(sql`DATE_TRUNC('week', ${ticketTable.finishedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo')`)
    .orderBy(sql`DATE_TRUNC('week', ${ticketTable.finishedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo')`);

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

export const getCachedDashboardData = async (
  companyId: string,
  period: DashboardPeriod,
) => {
  "use cache";
  cacheTag(cacheTags.dashboard(companyId));
  cacheLife("minutes");

  return getDashboardData(companyId, period);
};
