import "server-only";
import { updateTag } from "next/cache";

export const cacheTags = {
  jobRoles: (companyId: string) => `jobRoles:${companyId}`,
  tickets: (companyId: string) => `tickets:${companyId}`,
  userTickets: (companyId: string, userId: string) =>
    `tickets:${companyId}:user:${userId}`,
  dashboard: (companyId: string) => `dashboard:${companyId}`,
  reportOptions: (companyId: string) => `reportOptions:${companyId}`,
  sectors: (companyId: string) => `sectors:${companyId}`,
  collaborators: (companyId: string) => `collaborators:${companyId}`,
  invites: (companyId: string) => `invites:${companyId}`,
} as const;

// Every ticket listing, including user-filtered views, carries the company ticket tag.
const affectedTags = {
  ticketCreated: ["tickets", "dashboard", "sectors", "collaborators"],
  assignmentsChanged: ["tickets", "dashboard", "collaborators"],
  ticketStatusChanged: ["tickets", "dashboard"],
  collaboratorChanged: ["collaborators", "sectors", "dashboard", "tickets", "reportOptions"],
  inviteSent: ["invites", "dashboard"],
  inviteAccepted: ["invites", "collaborators", "sectors", "dashboard", "tickets", "reportOptions"],
  sectorCreated: ["sectors", "dashboard", "reportOptions"],
  jobRoleCreated: ["jobRoles", "dashboard"],
} as const;

export function invalidate(companyId: string, event: keyof typeof affectedTags) {
  for (const tag of affectedTags[event]) updateTag(cacheTags[tag](companyId));
}
