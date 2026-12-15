import { pageWindow } from "@/utils/parse-page";
import { db } from "@/db";
import { eq, count } from "drizzle-orm";
import { jobRoleTable } from "@/db/schema";
import { cacheLife, cacheTag } from "next/cache";
import { cacheTags } from "@/server/cache";
import { requireServerUser } from "@/modules/auth/guards/require-server-user";

export async function listJobRoles(companyId: string, page = 1) {
  const where = eq(jobRoleTable.companyId, companyId);

  const { rows, pagination } = await db.transaction(
    async (tx) => {
      const [{ total }] = await tx
        .select({ total: count() })
        .from(jobRoleTable)
        .where(where);
      const { offset, ...pagination } = pageWindow(page, total);
      const rows = await tx.query.jobRoleTable.findMany({
        where,
        orderBy: [jobRoleTable.name, jobRoleTable.id],
        limit: pagination.pageSize,
        offset,
      });
      return { rows, pagination };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );

  return {
    rows,
    ...pagination,
  };
}

export async function getJobRoles() {
  const user = await requireServerUser();
  return listJobRoles(user.companyId);
}

export async function getJobRolesForTable(companyId: string, page: number = 1) {
  "use cache";
  cacheTag(cacheTags.jobRoles(companyId));
  cacheLife("minutes");

  return listJobRoles(companyId, page);
}
