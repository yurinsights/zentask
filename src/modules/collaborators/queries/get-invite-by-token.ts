import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { inviteTable } from "@/db/schema";

export async function getInviteByToken(token: string) {
  const result = await db
    .select({
      id: inviteTable.id,
      email: inviteTable.email,
    })
    .from(inviteTable)
    .where(
      and(
        eq(inviteTable.token, token),
        isNull(inviteTable.acceptedAt),
        isNull(inviteTable.cancelledAt),
        gt(inviteTable.expiresAt, new Date()),
      ),
    )
    .limit(1);

  if (result.length === 0) {
    throw new Error("Convite inválido ou expirado");
  }

  return result[0];
}
