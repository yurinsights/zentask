import { sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { hashPassword } from "better-auth/crypto";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

import {
  companyTable,
  sectorTable,
  roleTable,
  permissionTable,
  rolePermissionTable,
  userTable,
  accountTable,
  jobRoleTable,
} from "./schema";

import { PERMISSIONS } from "../types/permissions";
import { ROLES } from "../types/roles";

export type Owner = {
  name: string;
  email: string;
  company: string;
  slug: string;
  password: string;
};

export async function createWorkspace<T extends Record<string, unknown>>(db: PgDatabase<PgQueryResultHKT, T>, owner: Owner) {
  return db.transaction(async (tx) => {
    // Serialize first access even when two tabs submit different company names.
    await tx.execute(sql`LOCK TABLE "company" IN SHARE ROW EXCLUSIVE MODE`);
    const [company] = await tx.select({ id: companyTable.id }).from(companyTable).limit(1);
    if (company) return false;
    const companyId = randomUUID();
    const sectorId = randomUUID();
    const adminRoleId = randomUUID();
    const userId = randomUUID();
    const jobRoleId = randomUUID();

    await tx.insert(companyTable).values({
      id: companyId,
      name: owner.company,
      slug: owner.slug,
    });

    await tx.insert(jobRoleTable).values({
      id: jobRoleId,
      name: "Gestor",
      companyId,
    });

    await tx.insert(sectorTable).values({
      id: sectorId,
      name: "Suporte",
      companyId,
    });

    const permissions = await tx.insert(permissionTable)
      .values(PERMISSIONS.map(key => ({ id: randomUUID(), key })))
      .returning();

    for (const [name, keys] of Object.entries(ROLES)) {
      const roleId = name === "ADMIN" ? adminRoleId : randomUUID();
      await tx.insert(roleTable).values({ id: roleId, name: name.toLowerCase() });
      await tx.insert(rolePermissionTable).values(
        permissions
          .filter(permission => keys.some(key => key === permission.key))
          .map(permission => ({ roleId, permissionId: permission.id })),
      );
    }

    await tx.insert(userTable).values({
      id: userId,
      name: owner.name,
      email: owner.email,
      companyId,
      jobRoleId,
      sectorId,
      roleId: adminRoleId,
      emailVerified: true,
      isActive: true,
    });

    await tx.insert(accountTable).values({
      id: randomUUID(),
      userId,
      providerId: "credential",
      accountId: userId,
      password: await hashPassword(owner.password),
    });
    return true;
  });
}
