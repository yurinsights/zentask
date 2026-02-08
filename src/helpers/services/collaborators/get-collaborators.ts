import { db } from "@/db";
import { eq } from "drizzle-orm";
import { userTable } from "@/db/schema";
import { mapCollaboratorToUserRow } from "./collaborators-mapper";
import { unstable_cache } from "next/cache";
import { requireServerUser } from "@/helpers/server/user/require-server-user";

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
  const user = await requireServerUser();

  return listCollaborators(user.companyId);
}

export function getCollaboratorsForTable(companyId: string) {
  return unstable_cache(
    async () => {
      const collaborators = await listCollaborators(companyId);
      return collaborators.map(mapCollaboratorToUserRow);
    },
    ["collaborators", `company:${companyId}`], 
    {
      tags: [`collaborators:${companyId}`],
    }
  )();
}