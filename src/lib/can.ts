import { and, eq } from "drizzle-orm";
import { db } from "@/db";

import {
  userTable as user,
  rolePermissionTable as rolePermission,
  permissionTable as permission,
  ticketTable as ticket,
  ticketAssignmentTable as ticketAssignment,
} from "@/db/schema";
import { PermissionKey } from "@/types/permissions";


export type CanOptions = {
  companyId?: string;
  ticketId?: string;
};

export async function can(
  userId: string,
  permissionKey: PermissionKey,
  options: CanOptions = {}
): Promise<boolean> {
  const { companyId, ticketId } = options;

  const [currentUser] = await db
    .select({
      id: user.id,
      companyId: user.companyId,
      roleId: user.roleId,
      isActive: user.isActive,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!currentUser || !currentUser.isActive || !currentUser.roleId) {
    return false;
  }

  if (companyId && currentUser.companyId !== companyId) {
    return false;
  }

  const [hasPermission] = await db
    .select({ ok: permission.id })
    .from(rolePermission)
    .innerJoin(permission, eq(permission.id, rolePermission.permissionId))
    .where(
      and(
        eq(rolePermission.roleId, currentUser.roleId),
        eq(permission.key, permissionKey)
      )
    )
    .limit(1);

  if (!hasPermission) return false;

  if (permissionKey.startsWith("ticket:") && ticketId) {
    const [currentTicket] = await db
      .select({
        createdById: ticket.createdById,
      })
      .from(ticket)
      .where(
        and(
          eq(ticket.id, ticketId),
          eq(ticket.companyId, currentUser.companyId)
        )
      )
      .limit(1);

    if (!currentTicket) return false;

    // dono do ticket
    if (currentTicket.createdById === userId) {
      return true;
    }

    const [isAssigned] = await db
      .select({ ok: ticketAssignment.id })
      .from(ticketAssignment)
      .where(
        and(
          eq(ticketAssignment.ticketId, ticketId),
          eq(ticketAssignment.userId, userId)
        )
      )
      .limit(1);

    if (!isAssigned) return false;
  }

  return true;
}
