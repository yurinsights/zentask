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
  assignees: { id: string; name: string }[];
  version: number;
  finishedAt: string | null;
};
