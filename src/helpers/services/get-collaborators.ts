import { db } from "@/db";
import { getServerUser } from "../server/user/get-server-user";
import { eq } from "drizzle-orm";
import { userTable } from "@/db/schema";

export async function listCollaborators(companyId: string) {
  return db.query.userTable.findMany({
    where: eq(userTable.companyId, companyId),
    with: {
      role: true,
      sector: true,
      jobRole: true,
      createdTickets: true,
      assignments: true,
    },
  });
}
export async function getCollaborators() {
  const user = await getServerUser();

  return listCollaborators(user.companyId);
}
