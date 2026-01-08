import { prisma } from "./prisma";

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

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) return false;
  if (companyId && user.companyId !== companyId) return false;

  const hasPermission = await prisma.rolePermission.findFirst({
    where: {
      roleId: user.roleId,
      permission: { key: permissionKey },
    },
  });
  if (!hasPermission) return false;

  if (permissionKey.startsWith("ticket:") && ticketId) {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: { assignments: true },
    });
    if (!ticket) return false;

    const isOwner = ticket.createdById === userId;
    const isAssigned = ticket.assignments.some((a) => a.userId === userId);
    if (!isOwner && !isAssigned) return false;
  }

  return true;
}
