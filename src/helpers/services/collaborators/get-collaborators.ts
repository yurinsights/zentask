import { db } from "@/db";
import { getServerUser } from "../../server/user/get-server-user";
import { eq } from "drizzle-orm";
import { userTable } from "@/db/schema";
import { mapCollaboratorToUserRow } from "./collaborators-mapper";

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

export async function getCollaboratorsForTable(companyId: string) {
  const collaborators = await listCollaborators(companyId);
  return collaborators.map(mapCollaboratorToUserRow);
}