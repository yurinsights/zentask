import { eq } from "drizzle-orm";
import { db } from "@/db";
import { inviteTable } from "@/db/schema";

export async function getInviteByToken(token: string) {
  const result = await db
    .select()
    .from(inviteTable)
    .where(eq(inviteTable.token, token));
  
  if (result.length === 0) {
    throw new Error("Convite inválido ou expirado");
  }

  return result[0];
}
