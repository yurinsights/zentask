import { db } from "@/db";
import { eq, count } from "drizzle-orm";
import { jobRoleTable } from "@/db/schema";
import { unstable_cache } from "next/cache";
import { cacheTags } from "@/lib/cache-tags";
import { requireServerUser } from "../server/user/require-server-user";

const PAGE_SIZE = 10;

export async function listJobRoles(
  companyId: string,
  page = 1,
) {
  const safePage = Math.max(1, Math.floor(page));
  const offset = (safePage - 1) * PAGE_SIZE;

  const where = eq(jobRoleTable.companyId, companyId);

  const [rows, [{ total }]] = await Promise.all([
    db.query.jobRoleTable.findMany({
      where,
      orderBy: [jobRoleTable.name],
      limit: PAGE_SIZE,
      offset,
    }),
    db.select({ total: count() }).from(jobRoleTable).where(where),
  ]);

  return {
    rows,
    total: Number(total),
    page: safePage,
    pageSize: PAGE_SIZE,
    pageCount: Math.ceil(Number(total) / PAGE_SIZE),
  };
}

export async function getJobRoles() {
  const user = await requireServerUser();
  return listJobRoles(user.companyId);
}

export function getJobRolesForTable(companyId: string, page: number = 1) {
  return unstable_cache(
    async () => {
      return listJobRoles(companyId, page);
    },
    [`jobRoles:${companyId}:page:${page}`],
    {
      tags: [cacheTags.jobRoles(companyId)],
    }
  )();
}
