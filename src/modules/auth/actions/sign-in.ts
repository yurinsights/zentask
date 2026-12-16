"use server";

import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { getPermissionsByRoleId } from "@/modules/auth/queries/get-server-user";
import { homePath } from "@/modules/auth/rules/access";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { db } from "@/db";
import { accountTable, companyTable, sessionTable, userTable } from "@/db/schema";

type SignInResult =
  | { ok: true }
  | { ok: false; error: "INVALID_CREDENTIALS" | "ACCOUNT_INACTIVE" | "FIRST_ACCESS" | "NEW_PASSWORD" };

export async function signIn(email: string, password: string, next?: string): Promise<SignInResult> {
  if (typeof email !== "string" || typeof password !== "string" || password.length > 128) {
    return { ok: false, error: "INVALID_CREDENTIALS" };
  }
  email = email.trim().toLowerCase();
  // Temporary credentials cannot issue a Better Auth session.
  const [initial] = await db.select({ id: accountTable.id, hash: accountTable.password })
    .from(accountTable)
    .innerJoin(userTable, eq(userTable.id, accountTable.userId))
    .innerJoin(companyTable, eq(companyTable.id, userTable.companyId))
    .where(and(eq(accountTable.providerId, "initial-password"), eq(userTable.email, email),
      eq(userTable.isActive, true), eq(companyTable.isActive, true)));
  if (initial?.hash) {
    if (!await verifyPassword({ hash: initial.hash, password })) {
      return { ok: false, error: "INVALID_CREDENTIALS" };
    }
    if (next === undefined) return { ok: false, error: "FIRST_ACCESS" };
    if (typeof next !== "string" || next.length < 8 || next.length > 128 || next === password) {
      return { ok: false, error: "NEW_PASSWORD" };
    }
    const [changed] = await db.update(accountTable).set({
      password: await hashPassword(next), providerId: "credential", updatedAt: new Date(),
    }).where(and(eq(accountTable.id, initial.id), eq(accountTable.providerId, "initial-password"),
      eq(accountTable.password, initial.hash))).returning({ id: accountTable.id });
    if (!changed) return { ok: false, error: "INVALID_CREDENTIALS" };
    password = next;
  }
  let result;
  try {
    result = await auth.api.signInEmail({ body: { email, password } });
  } catch (error) {
    if (error instanceof APIError && error.status === "UNAUTHORIZED") {
      return { ok: false, error: "INVALID_CREDENTIALS" };
    }
    throw error;
  }

  if (!result?.user?.id) {
    return { ok: false, error: "INVALID_CREDENTIALS" };
  }

  const dbUser = await db.query.userTable.findFirst({
    where: eq(userTable.id, result.user.id),
    with: {
      company: true,
    },
  });

  if (!dbUser || !dbUser.isActive || !dbUser.company?.isActive) {
    await db.delete(sessionTable).where(eq(sessionTable.userId, result.user.id));
    return { ok: false, error: "ACCOUNT_INACTIVE" };
  }

  if (!dbUser.company?.slug) {
    throw new Error("Company slug not found");
  }

  const path = homePath(dbUser.company.slug, await getPermissionsByRoleId(dbUser.roleId));
  if (!path) notFound();
  redirect(path);
}
