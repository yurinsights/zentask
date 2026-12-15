import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { Fallback } from "@/components/common/fallback";
import { getServerUser } from "@/modules/auth/queries/get-server-user";
import { homePath } from "@/modules/auth/rules/access";
import { SignInForm } from "./_components/sign-in";

export const metadata = { title: "Login" };

async function Login() {
  const user = await getServerUser();
  if (user) {
    const path = homePath(user.company.slug, user.permissions);
    if (!path) notFound();
    redirect(path);
  }
  return <SignInForm />;
}

export default function Authentication() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center p-6">
      <Suspense fallback={<Fallback />}>
        <Login />
      </Suspense>
    </main>
  );
}
