"use server";

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { userTable } from "@/db/schema";

type SignInResult =
  | { ok: true }
  | { ok: false; error: "INVALID_CREDENTIALS" };

export async function signIn(email: string, password: string): Promise<SignInResult> {
  const result = await auth.api.signInEmail({
    body: {
      email,
      password,
    },
  });

   if (!result?.user?.id) {
    return { ok: false, error: "INVALID_CREDENTIALS" };
  }

 const dbUser = await db.query.userTable.findFirst({
    where: eq(userTable.id, result.user.id),
    with: {
      company: true,
    },
  });

  if (!dbUser?.company?.slug) {
    throw new Error("Company slug not found");
  }

  redirect(`/${dbUser?.company.slug}/dashboard`);
}
