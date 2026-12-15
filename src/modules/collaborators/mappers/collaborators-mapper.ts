import { UserRow } from "../types/user-row";
import { CollaboratorWithRelations } from "../types/collaborators-types";

export function mapCollaboratorToUserRow(
  user: CollaboratorWithRelations
): UserRow {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role?.name ?? "—",
    sector: user.sector?.name ?? "—",
    jobRoleId: user.jobRoleId,
    jobRole: user.jobRole?.name ?? null,
    roleId: user.roleId,
    sectorId: user.sectorId? user.sectorId : "",
    emailVerified: user.emailVerified,
    isActive: user.isActive,
    ticketsCount: user.createdTickets.length,
    assignmentsCount: user.assignments.length,
  };
}
