import { homePath } from "../rules/access";
import { notFound, redirect } from "next/navigation";
import { requireServerUser } from "./require-server-user";
import type { PermissionKey } from "@/types/permissions";
import type { ServerUser } from "@/types/server-user";


export async function requirePermission(
  permissionKey: PermissionKey,
): Promise<ServerUser> {
  const user = await requireServerUser();

  if (!user.permissions.includes(permissionKey)) {
    const path = homePath(user.company.slug, user.permissions);
    if (!path) notFound();
    redirect(path);
  }

  return user;
}
