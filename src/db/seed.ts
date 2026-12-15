import "dotenv/config";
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

const PERMISSIONS = [
  "ticket:create",
  "ticket:edit",
  "ticket:view",
  "ticket:assign",
  "ticket:close",
  "ticket:kanban:view",
  "user:manage",
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  admin: [
    "ticket:create",
    "ticket:edit",
    "ticket:view",
    "ticket:assign",
    "ticket:close",
    "ticket:kanban:view",
    "user:manage",
  ],
};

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
  console.log("SEED START");

  const companyId = randomUUID();
  const sectorId = randomUUID();
  const roleId = randomUUID();
  const userId = randomUUID();
  const jobRoleId = randomUUID();

  // ---------------- Company ----------------
  await db.insert(companyTable).values({
    id: companyId,
    name: "Acme Inc",
    slug: "acme",
  });

  // ---------------- Job Role ----------------
  await db.insert(jobRoleTable).values({
    id: jobRoleId,
    name: "Gestor",
    companyId,
  });

  // ---------------- Sector ----------------
  await db.insert(sectorTable).values({
    id: sectorId,
    name: "Suporte",
    companyId,
  });

  // ---------------- Role ----------------
  await db.insert(roleTable).values({
    id: roleId,
    name: "admin",
    description: "Administrador do sistema",
  });

  // ---------------- Permissions ----------------
  const permissionMap = new Map<string, string>();

  for (const key of PERMISSIONS) {
    const permissionId = randomUUID();

    await db.insert(permissionTable).values({
      id: permissionId,
      key,
    });

    permissionMap.set(key, permissionId);
  }

  // ---------------- Role → Permissions ----------------
  for (const permissionKey of ROLE_PERMISSIONS.admin) {
    await db.insert(rolePermissionTable).values({
      roleId,
      permissionId: permissionMap.get(permissionKey)!,
    });
  }

  // ---------------- User ----------------
  await db.insert(userTable).values({
    id: userId,
    name: "Admin",
    email: "admin@acme.com",
    companyId,
    jobRoleId,
    sectorId,
    roleId,
    emailVerified: true,
    isActive: true,
  });

  // ---------------- Account ----------------
  await db.insert(accountTable).values({
    id: randomUUID(),
    userId,
    providerId: "credential",
    accountId: userId,
    password: await hashPassword(adminPassword),
  });

  console.log("✅ Seed finalizado com sucesso");

  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Erro no seed", err);
  process.exit(1);
});
