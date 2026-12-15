import { z } from "zod";
import type { ReportsFilters } from "./types/reports-types";

export type ReportParams = Record<string, string | string[] | undefined>;

const periods = { "7d": 7, "30d": 30, "90d": 90 } as const;
const calendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const date = z.iso.date().refine(value => !value.startsWith("0000-"));

export function validateRange(from: unknown, to: unknown) {
  const start = date.safeParse(from);
  const end = date.safeParse(to);
  if (!start.success || !end.success) {
    return { error: "Informe uma data inicial e uma data final válidas." };
  }
  if (start.data > end.data) {
    return { error: "A data inicial deve ser anterior ou igual à data final." };
  }
  return { range: { from: start.data, to: end.data } };
}

export function parseReportFilters(params: ReportParams, now = new Date()):
  | { filters: ReportsFilters }
  | { error: string } {
  const period = params.period === "custom" || params.period === "7d" || params.period === "90d"
    ? params.period : "30d";
  const { priority, sectorId, technicianId } = params;
  const common = {
    period,
    priority: priority === "high" || priority === "medium" || priority === "low" ? priority : undefined,
    sectorId: typeof sectorId === "string" && sectorId !== "all" ? sectorId || undefined : undefined,
    technicianId: typeof technicianId === "string" && technicianId !== "all" ? technicianId || undefined : undefined,
  } satisfies Omit<ReportsFilters, "from" | "to">;

  if (period === "custom") {
    const result = validateRange(params.from, params.to);
    if (!result.range) return { error: result.error };
    return { filters: { ...common, ...result.range } };
  }

  const to = calendar.format(now);
  const first = new Date(to + "T00:00:00Z");
  first.setUTCDate(first.getUTCDate() - periods[period] + 1);
  return { filters: { ...common, from: first.toISOString().slice(0, 10), to } };
}
