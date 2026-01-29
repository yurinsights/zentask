export const dynamic = "force-dynamic";

import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireServerUser();

  const companySlug = user.company.slug;

  if (companySlug) {
    redirect(`/${companySlug}/dashboard`);
  }
}
