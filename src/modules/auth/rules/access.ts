import type { PermissionKey } from "@/types/permissions";

export function ticketOwnerFilter(
  user: { id: string; permissions: PermissionKey[] },
  requestedOwner?: string,
) {
  return user.permissions.includes("ticket:assign") ? requestedOwner : user.id;
}

export function homePath(slug: string, permissions: PermissionKey[]) {
  if (permissions.includes("ticket:assign")) return `/${slug}/dashboard`;
  if (permissions.includes("ticket:view")) return `/${slug}/tickets/all-tickets`;
  if (permissions.includes("ticket:create")) return `/${slug}/tickets/new`;
  if (permissions.includes("user:manage")) return `/${slug}/management/collaborators`;
  if (permissions.includes("ticket:kanban:view")) return `/${slug}/tickets/board`;
  return null;
}
