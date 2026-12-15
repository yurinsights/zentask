import { InferSelectModel } from "drizzle-orm";
import {
  userTable,
  roleTable,
  sectorTable,
  jobRoleTable,
  ticketTable,
  ticketAssignmentTable,
} from "@/db/schema";

export type CollaboratorWithRelations =
  InferSelectModel<typeof userTable> & {
    role: InferSelectModel<typeof roleTable> | null;
    sector: InferSelectModel<typeof sectorTable> | null;
    jobRole: InferSelectModel<typeof jobRoleTable> | null;
    createdTickets: InferSelectModel<typeof ticketTable>[];
    assignments: InferSelectModel<typeof ticketAssignmentTable>[];
  };
