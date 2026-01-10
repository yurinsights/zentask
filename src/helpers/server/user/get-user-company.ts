import { db } from "@/db";
import { userTable, companyTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getUserCompany(userId: string) {
  const result = await db
    .select({
      id: companyTable.id,
      name: companyTable.name,
      imageUrl: companyTable.imageUrl,
      slug: companyTable.slug,
    })
    .from(userTable)
    .innerJoin(
      companyTable,
      eq(userTable.companyId, companyTable.id)
    )
    .where(eq(userTable.id, userId))
    .limit(1);

  return result[0] ?? null;
}
