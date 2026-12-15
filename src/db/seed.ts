import "dotenv/config";
import { and, eq } from "drizzle-orm";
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

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Seed script cannot be executed in production");
  }

  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 8) {
    throw new Error(
      "SEED_ADMIN_PASSWORD env var must be set with at least 8 characters",
    );
  }

  console.log("🌱 Seeding database...");

  await db.transaction(async (tx) => {
    const companyId = randomUUID();
    const sectorId = randomUUID();
    const adminRoleId = randomUUID();
    const userId = randomUUID();
    const jobRoleId = randomUUID();

    const [created] = await tx.insert(companyTable).values({
      id: companyId,
      name: "Acme Inc",
      slug: "acme",
    }).onConflictDoNothing({ target: companyTable.slug }).returning({ id: companyTable.id });

    if (!created) {
      const [admin] = await tx.select({ id: userTable.id })
        .from(userTable)
        .innerJoin(companyTable, eq(companyTable.id, userTable.companyId))
        .innerJoin(accountTable, eq(accountTable.userId, userTable.id))
        .where(and(eq(companyTable.slug, "acme"), eq(userTable.email, "admin@acme.com"),
          eq(accountTable.providerId, "credential")));
      if (!admin) throw new Error("A empresa acme já existe sem a conta inicial. Confira a base.");
      return;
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
      name: "Admin",
      email: "admin@acme.com",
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
      password: await hashPassword(adminPassword),
    });
  });

  console.log("✅ Seed finalizado com sucesso");

  process.exit(0);
}

seed().catch((err) => {
  console.error("Erro no seed", err instanceof Error ? err.name : "Erro inesperado");
  process.exit(1);
});
