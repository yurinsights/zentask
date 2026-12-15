import { InferSelectModel } from "drizzle-orm";
import {
  ticketTable,
  sectorTable,
  userTable,
  ticketAssignmentTable,
} from "@/db/schema";

export type TicketWithRelations =
  InferSelectModel<typeof ticketTable> & {
    sector: InferSelectModel<typeof sectorTable> | null;
    createdBy: InferSelectModel<typeof userTable>;
    assignments: (InferSelectModel<typeof ticketAssignmentTable> & {
      user: InferSelectModel<typeof userTable>;
    })[];
  };
