"use server";

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getServerUser } from "@/helpers/server/user/get-server-user";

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

  const user = await getServerUser()

  redirect(`/${user?.company.slug}/dashboard`);
}
