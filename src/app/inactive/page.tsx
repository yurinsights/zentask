import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";
import { homePath } from "@/modules/auth/rules/access";
import { notFound, redirect } from "next/navigation";
import { getPermissionsByRoleId, getSessionUser, getUserById } from "@/modules/auth/queries/get-server-user";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Ban } from "lucide-react";
import Link from "next/link";

export default function InactiveAccountPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <InactiveAccountContent />
    </Suspense>
  );
}

async function InactiveAccountContent() {
  const session = await getSessionUser();

  if (!session?.user) {
    redirect("/authentication");
  }

  const dbUser = await getUserById(session.user.id);

  if (!dbUser) {
    redirect("/authentication");
  }
  if (dbUser.isActive && dbUser.company?.isActive) {
    if (dbUser.company?.slug) {
      const path = homePath(dbUser.company.slug, await getPermissionsByRoleId(dbUser.roleId));
      if (!path) notFound();
      redirect(path);
    }
    redirect("/authentication");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Ban className="h-7 w-7" />
          </div>

          <h1 className="text-xl font-semibold">Acesso bloqueado</h1>

          <p className="text-sm text-muted-foreground">
            O acesso à sua conta ou empresa está suspenso.
          </p>
        </CardHeader>

        <CardContent className="text-center text-sm text-muted-foreground">
          Se você acredita que isso é um erro ou precisa de ajuda, entre em
          contato com o responsável da sua empresa.
        </CardContent>

        <CardFooter className="flex justify-center">
          <Button asChild variant="outline">
            <Link href="/authentication">Voltar para o login</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
