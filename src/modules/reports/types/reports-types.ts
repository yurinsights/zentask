export type ReportPeriod = "7d" | "30d" | "90d" | "custom";

export type ReportsFilters = {
  period: ReportPeriod;
  from: string;
  to: string;
  sectorId?: string;
  priority?: "low" | "medium" | "high";
  technicianId?: string;
};

export type ReportsSummary = {
  totalCreated: number;
  totalOpen: number;
  totalInProgress: number;
  totalResolved: number;
  avgResolutionHours: number;
  p50ResolutionHours: number;
  p90ResolutionHours: number;
  deltas: {
    totalCreatedPct: number | null;
    totalResolvedPct: number | null;
    avgResolutionHoursDiff: number | null;
    p90ResolutionHoursDiff: number | null;
  };
};

export type ReportsTimelinePoint = {
  date: string;
  created: number;
  resolved: number;
};

export type ReportsSectorItem = {
  sector: string;
  open: number;
  inProgress: number;
  done: number;
};

export type ReportsStatusItem = {
  status: string;
  count: number;
};

export type ReportsPriorityItem = {
  priority: string;
  count: number;
};

export type ReportsTechnicianPerformance = {
  id: string;
  name: string;
  assigned: number;
  inProgress: number;
  resolved: number;
  resolutionRate: number | null;
  avgResolutionHours: number | null;
};

export type ReportsResolutionTrendPoint = {
  period: string;
  avgHours: number;
};

export type ReportsAgingBucket = {
  bucket: "lt_24h" | "1_3d" | "3_7d" | "gt_7d";
  label: string;
  count: number;
};

export type ReportsOldestTicket = {
  id: string;
  ticketNumber: string | null;
  title: string;
  status: string;
  priority: string;
  sectorName: string;
  createdAt: string;
  ageHours: number;
};

export type ReportsFilterOptions = {
  sectors: { id: string; name: string }[];
  technicians: { id: string; name: string }[];
};

export type ReportsData = {
  range: {
    from: string;
    to: string;
  };
  summary: ReportsSummary;
  timeline: ReportsTimelinePoint[];
  sectors: ReportsSectorItem[];
  statuses: ReportsStatusItem[];
  priorities: ReportsPriorityItem[];
  technicians: ReportsTechnicianPerformance[];
  resolutionTrend: ReportsResolutionTrendPoint[];
  aging: ReportsAgingBucket[];
  oldestTickets: ReportsOldestTicket[];
  filterOptions: ReportsFilterOptions;
};
