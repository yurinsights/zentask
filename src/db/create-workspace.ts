import { and, eq, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { hashPassword } from "better-auth/crypto";
import { db } from "./index";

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

type Owner = {
  name: string;
  email: string;
  company: string;
  slug: string;
  password: string;
};

export async function needsSetup() {
  if (process.env.ZENTASK_LOCAL_SETUP !== "1") return false;
  const [company] = await db.select({ id: companyTable.id }).from(companyTable).limit(1);
  return !company;
}

export async function createWorkspace(owner: Owner, mode: "seed" | "setup") {
  return db.transaction(async (tx) => {
    if (mode === "setup") {
      if (process.env.ZENTASK_LOCAL_SETUP !== "1") return false;
      // Serialize first access even when two tabs submit different company names.
      await tx.execute(sql`LOCK TABLE "company" IN SHARE ROW EXCLUSIVE MODE`);
      const [company] = await tx.select({ id: companyTable.id }).from(companyTable).limit(1);
      if (company) return false;
    }
    const companyId = randomUUID();
    const sectorId = randomUUID();
    const adminRoleId = randomUUID();
    const userId = randomUUID();
    const jobRoleId = randomUUID();

    const [created] = await tx.insert(companyTable).values({
      id: companyId,
      name: owner.company,
      slug: owner.slug,
    }).onConflictDoNothing({ target: companyTable.slug }).returning({ id: companyTable.id });

    if (!created) {
      const [admin] = await tx.select({ id: userTable.id })
        .from(userTable)
        .innerJoin(companyTable, eq(companyTable.id, userTable.companyId))
        .innerJoin(accountTable, eq(accountTable.userId, userTable.id))
        .where(and(eq(companyTable.slug, owner.slug), eq(userTable.email, owner.email),
          eq(accountTable.providerId, "credential")));
      if (!admin) throw new Error("A empresa acme já existe sem a conta inicial. Confira a base.");
      return false;
    }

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
