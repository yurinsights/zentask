import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import {
  userTable as user,
  rolePermissionTable as rolePermission,
  permissionTable as permission,
} from "@/db/schema";

import type { ServerUser } from "@/types/server-user";
import type { PermissionKey } from "@/types/permissions";

export async function getServerUser(): Promise<ServerUser> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/authentication");
  }

  const dbUser = await db.query.userTable.findFirst({
    where: eq(user.id, session.user.id),
    with: {
      company: true,
    },
  });

  if (!dbUser || !dbUser.companyId || !dbUser.roleId) {
    throw new Error("Usuário inválido ou sem empresa/role");
  }

  const rows = await db
    .select({ key: permission.key })
    .from(rolePermission)
    .innerJoin(permission, eq(permission.id, rolePermission.permissionId))
    .where(eq(rolePermission.roleId, dbUser.roleId));

  const permissions = rows.map(
    r => r.key as PermissionKey
  );

  return {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    image: dbUser.image ?? "",
    companyId: dbUser.companyId,
    roleId: dbUser.roleId,
    permissions,

    company: {
      id: dbUser.company!.id,
      name: dbUser.company!.name,
      slug: dbUser.company!.slug,
      imageUrl: dbUser.company!.imageUrl,
    },
  };
}
