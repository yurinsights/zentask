export type TicketRow = {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  sector: string;
  sectorId: string;
  createdBy: string;
  assignedTo: string | null;
  assignedIds: string[];
  version: number;
  finishedAt: string | null;
};
