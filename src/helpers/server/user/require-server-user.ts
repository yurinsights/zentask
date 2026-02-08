import { ServerUser } from "@/types/server-user";
import { redirect } from "next/navigation";
import { getServerUser } from "./get-server-user";

export async function requireServerUser(): Promise<ServerUser> {
  const user = await getServerUser();

  if (!user) {
    redirect("/authentication");
  }

  return user;
}