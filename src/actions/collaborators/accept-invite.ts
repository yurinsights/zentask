"use server";

import { db } from "@/db";
import { inviteTable, userTable } from "@/db/schema";
import { actionClient } from "@/lib/action-client";
import { eq } from "drizzle-orm";
import { returnValidationErrors } from "next-safe-action";
import z from "zod";

export const acceptInviteSchema = z.object({
  token: z.string(),
  name: z.string().min(2),
});

export const acceptInvite = actionClient
  .inputSchema(acceptInviteSchema)
  .action(async ({ parsedInput }) => {
    const invite = await db
      .select()
      .from(inviteTable)
      .where(eq(inviteTable.token, parsedInput.token))
      .limit(1)
      .then((res) => res[0]);

    if (!invite) {
      returnValidationErrors(acceptInviteSchema, {
        _errors: ["Convite inválido"],
      });
    }

    if (invite.acceptedAt) {
      returnValidationErrors(acceptInviteSchema, {
        _errors: ["Convite já utilizado"],
      });
    }

    if (invite.expiresAt < new Date()) {
      returnValidationErrors(acceptInviteSchema, {
        _errors: ["Convite expirado"],
      });
    }

    if (!invite.companyId || !invite.roleId || !invite.jobRoleId) {
      returnValidationErrors(acceptInviteSchema, {
        _errors: ["Convite incompleto"],
      });
    }

    const updated = await db
      .update(userTable)
      .set({
        name: parsedInput.name,
        companyId: invite.companyId,
        sectorId: invite.sectorId,
        roleId: invite.roleId,
        jobRoleId: invite.jobRoleId,
        isActive: true,
        emailVerified: true,
      })
      .where(eq(userTable.email, invite.email))
      .returning();

    if (!updated.length) {
      returnValidationErrors(acceptInviteSchema, {
        _errors: ["Usuário não encontrado no auth"],
      });
    }

    await db
      .update(inviteTable)
      .set({ acceptedAt: new Date() })
      .where(eq(inviteTable.id, invite.id));

    return { success: true };
  });
