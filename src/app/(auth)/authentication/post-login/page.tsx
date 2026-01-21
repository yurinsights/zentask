import { getServerUser } from "@/helpers/server/user/get-server-user";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await getServerUser();

  const companySlug = user.company.slug;

  if (companySlug) {
    redirect(`/${companySlug}/dashboard`);
  }
}
