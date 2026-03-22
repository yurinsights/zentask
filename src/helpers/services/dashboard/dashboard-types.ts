export interface TicketStatusData {
  status: string;
  count: number;
}

export interface TicketPriorityData {
  priority: string;
  count: number;
}

export interface CollaboratorProductivityData {
  name: string;
  resolved: number;
  assigned: number;
}

export interface SectorTicketsData {
  sector: string;
  open: number;
  inProgress: number;
  done: number;
}

export interface TimelineData {
  date: string;
  created: number;
  resolved: number;
}

export interface ResolutionTimeData {
  period: string;
  avgTime: number;
}

export interface DashboardData {
  ticketStatus: TicketStatusData[];
  ticketPriorities: TicketPriorityData[];
  collaboratorProductivity: CollaboratorProductivityData[];
  sectorTickets: SectorTicketsData[];
  timeline: TimelineData[];
  resolutionTime: ResolutionTimeData[];
  totalTickets: number;
  openTickets: number;
  completedTickets: number;
  avgResolutionTime: number;
}

export type TimelineFilter = "last30days" | "year";
