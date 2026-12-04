import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import {
  userTable as user,
  rolePermissionTable as rolePermission,
  permissionTable as permission,
} from "@/db/schema";

import type { ServerUser } from "@/types/server-user";
import type { PermissionKey } from "@/types/permissions";
import { cache } from "react";

export const getSessionUser = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
});

export const getUserById = cache(async (userId: string) => {
  return db.query.userTable.findFirst({
    where: eq(user.id, userId),
    with: {
      company: true,
      role: true,
      sector: true,
      jobRole: true,
    },
  });
});

export const getPermissionsByRoleId = cache(async (roleId: string) => {
  const rows = await db
    .select({ key: permission.key })
    .from(rolePermission)
    .innerJoin(permission, eq(permission.id, rolePermission.permissionId))
    .where(eq(rolePermission.roleId, roleId));
  return rows.map((r) => r.key as PermissionKey);
});

export const getServerUser = cache(async (): Promise<ServerUser | null> => {
  const session = await getSessionUser();
  if (!session?.user) return null;
  const dbUser = await getUserById(session.user.id);
  if (!dbUser) return null;

  if (!dbUser || !dbUser.isActive || !dbUser.company || !dbUser.roleId) {
    return null;
  }

  const permissions = await getPermissionsByRoleId(dbUser.roleId);

  return {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    image: dbUser.image ?? "",
    companyId: dbUser.companyId,
    sectorId: dbUser.sectorId || null,
    jobRoleId: dbUser.jobRoleId,
    roleId: dbUser.roleId,
    permissions,

    company: {
      id: dbUser.company.id,
      name: dbUser.company.name,
      slug: dbUser.company.slug,
      imageUrl: dbUser.company.imageUrl,
    },

    sector: dbUser.sector
      ? {
          id: dbUser.sector.id,
          name: dbUser.sector.name,
        }
      : null,
  };
});
