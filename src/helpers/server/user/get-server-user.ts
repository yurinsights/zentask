import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { userTable } from "@/db/schema";

export async function getServerUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/authentication");
  }

  const user = await db.query.userTable.findFirst({
    where: eq(userTable.id, session.user.id),
    with: {
      company: true,
    },
  });

  if (!user || !user.companyId) {
    throw new Error("Usuário sem empresa associada");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? "",
    companyId: user.companyId,

    company: {
      id: user.company?.id,
      name: user.company?.name,
      slug: user.company?.slug,
      imageUrl: user.company?.imageUrl,
    },
  };
}
