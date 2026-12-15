import type { InferSelectModel } from "drizzle-orm";
import type { ticketTable } from "@/db/schema";

export type TicketWithRelations = InferSelectModel<typeof ticketTable> & {
  sector: { name: string } | null;
  createdBy: { name: string };
  assignments: { user: { id: string; name: string } }[];
};
