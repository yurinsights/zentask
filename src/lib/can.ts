import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  userTable as user,
  rolePermissionTable as rolePermission,
  permissionTable as permission,
  ticketTable as ticket,
  ticketAssignmentTable as ticketAssignment,
} from "@/db/schema";

type CanOptions = {
  companyId?: string;
  ticketId?: string;
};

export async function can(
  userId: string,
  permissionKey: string,
  options: CanOptions = {}
): Promise<boolean> {
  const { companyId, ticketId } = options;

  const [currentUser] = await db
    .select()
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!currentUser) return false;
  if (companyId && currentUser.companyId !== companyId) return false;

  const [hasPermission] = await db
    .select({ ok: rolePermission.roleId })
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
      .where(eq(ticket.id, ticketId))
      .limit(1);

    if (!currentTicket) return false;

    const isOwner = currentTicket.createdById === userId;

    if (isOwner) return true;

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
