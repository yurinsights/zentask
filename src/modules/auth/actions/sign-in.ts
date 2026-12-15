"use server";

import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { getPermissionsByRoleId } from "@/modules/auth/queries/get-server-user";
import { homePath } from "@/modules/auth/rules/access";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sessionTable, userTable } from "@/db/schema";

type SignInResult =
  | { ok: true }
  | { ok: false; error: "INVALID_CREDENTIALS" | "ACCOUNT_INACTIVE" };

export async function signIn(email: string, password: string): Promise<SignInResult> {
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
