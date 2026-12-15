import { notFound } from "next/navigation";
import { requireServerUser } from "./require-server-user";
import type { ServerUser } from "@/types/server-user";

export async function requireTenantUser(companySlug: string): Promise<ServerUser> {
  const user = await requireServerUser();

  if (user.company.slug !== companySlug) {
    notFound();
  }

  return user;
}
