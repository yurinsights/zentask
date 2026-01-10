import { relations } from "drizzle-orm";
import {
  userTable as user,
  ticketTable as ticket,
  ticketAssignmentTable as ticketAssignment,
  companyTable as company,
  sectorTable as sector,
  roleTable as role,
  jobRoleTable as jobRole,
  sessionTable as session,
  accountTable as account,
} from "./schema";

export const companyRelations = relations(company, ({ many }) => ({
  sectors: many(sector),
  users: many(user),
  tickets: many(ticket),
}));

export const sectorRelations = relations(sector, ({ one, many }) => ({
  company: one(company, {
    fields: [sector.companyId],
    references: [company.id],
  }),
  users: many(user),
  tickets: many(ticket),
}));

export const userRelations = relations(user, ({ one, many }) => ({
  company: one(company, {
    fields: [user.companyId],
    references: [company.id],
  }),
  sector: one(sector, {
    fields: [user.sectorId],
    references: [sector.id],
  }),
  role: one(role, {
    fields: [user.roleId],
    references: [role.id],
  }),
  jobRole: one(jobRole, {
    fields: [user.jobRoleId],
    references: [jobRole.id],
  }),
  createdTickets: many(ticket, {
    relationName: "createdTickets",
  }),
  assignments: many(ticketAssignment, {
    relationName: "userAssignments",
  }),
  sessions: many(session),
  accounts: many(account),
}));

export const ticketRelations = relations(ticket, ({ one, many }) => ({
  company: one(company, {
    fields: [ticket.companyId],
    references: [company.id],
  }),
  sector: one(sector, {
    fields: [ticket.sectorId],
    references: [sector.id],
  }),
  createdBy: one(user, {
    fields: [ticket.createdById],
    references: [user.id],
    relationName: "createdTickets",
  }),
  assignments: many(ticketAssignment),
}));

export const ticketAssignmentRelations = relations(
  ticketAssignment,
  ({ one }) => ({
    ticket: one(ticket, {
      fields: [ticketAssignment.ticketId],
      references: [ticket.id],
    }),
    user: one(user, {
      fields: [ticketAssignment.userId],
      references: [user.id],
      relationName: "userAssignments",
    }),
  })
);
