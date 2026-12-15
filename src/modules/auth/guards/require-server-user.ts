import { ServerUser } from "@/types/server-user";
import { redirect } from "next/navigation";
import { getServerUser, getSessionUser, getUserById } from "../queries/get-server-user";

export async function requireServerUser(): Promise<ServerUser> {
  const user = await getServerUser();

  if (!user) {
    const session = await getSessionUser();
    if (session?.user) {
      const dbUser = await getUserById(session.user.id);
      if (dbUser && (!dbUser.isActive || !dbUser.company?.isActive)) {
        redirect("/inactive");
      }
    }

    redirect("/authentication");
  }

  return user;
}