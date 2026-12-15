import { db } from "@/db";
import { cacheTags } from "@/server/cache";
import { cacheLife, cacheTag } from "next/cache";
import type { ReportsFilters } from "../types/reports-types";
import { getReportFilterOptions, getReportsData } from "./report-data";

async function getCachedFilterOptions(companyId: string) {
  "use cache";
  cacheTag(cacheTags.reportOptions(companyId));
  cacheLife("minutes");

  return getReportFilterOptions(db, companyId);
}

export async function getCachedReportsData(
  companyId: string,
  filters: ReportsFilters,
) {
  "use cache";
  cacheTag(cacheTags.tickets(companyId));
  cacheTag(cacheTags.dashboard(companyId));
  cacheLife("minutes");

  return getReportsData(db, companyId, filters, getCachedFilterOptions(companyId));
}
