import { db } from "@/db";
import { eq, count } from "drizzle-orm";
import { userTable } from "@/db/schema";
import { mapCollaboratorToUserRow } from "./collaborators-mapper";
import { unstable_cache } from "next/cache";
import { requireServerUser } from "@/helpers/server/user/require-server-user";

const PAGE_SIZE = 10;

export async function listCollaborators(
  companyId: string,
  page = 1,
) {
  const offset = (page - 1) * PAGE_SIZE;

  const where = eq(userTable.companyId, companyId);

  const [rows, [{ total }]] = await Promise.all([
    db.query.userTable.findMany({
      where,
      orderBy: (user, { desc }) => [desc(user.createdAt)],
      limit: PAGE_SIZE,
      offset,
      with: {
        role: true,
        sector: true,
        jobRole: true,
        createdTickets: true,
        assignments: true,
      },
    }),
    db.select({ total: count() }).from(userTable).where(where),
  ]);

  return {
    rows,
    total: Number(total),
    page,
    pageSize: PAGE_SIZE,
    pageCount: Math.ceil(Number(total) / PAGE_SIZE),
  };
}

export async function getCollaborators() {
  const user = await requireServerUser();
  return listCollaborators(user.companyId);
}

export function getCollaboratorsForTable(companyId: string, page: number = 1) {
  return unstable_cache(
    async () => {
      const result = await listCollaborators(companyId, page);
      return { ...result, rows: result.rows.map(mapCollaboratorToUserRow) };
    },
    [`collaborators:${companyId}:page:${page}`],
    {
      tags: [`collaborators:${companyId}`],
    }
  )();
}