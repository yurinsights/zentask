"use server";

import { db } from "@/db";
import { inviteTable, userTable } from "@/db/schema";
import { invalidate } from "@/server/cache";
import { DomainError } from "@/server/errors";
import { publicActionClient } from "@/server/action-clients";
import { and, eq, isNull } from "drizzle-orm";
import { returnValidationErrors } from "next-safe-action";
import { acceptInviteSchema } from "../schemas/accept-invite";
import { getSessionUser } from "@/modules/auth/queries/get-server-user";

export const acceptInvite = publicActionClient
  .inputSchema(acceptInviteSchema)
  .action(async ({ parsedInput }) => {
    const session = await getSessionUser();
    if (!session?.user?.email) {
      return returnValidationErrors(acceptInviteSchema, {
        _errors: ["Usuário não autenticado"],
      });
    }

    const invite = await db
      .select()
      .from(inviteTable)
      .where(eq(inviteTable.token, parsedInput.token))
      .limit(1)
      .then((res) => res[0]);

    if (!invite) {
      return returnValidationErrors(acceptInviteSchema, {
        _errors: ["Convite inválido"],
      });
    }

    if (invite.acceptedAt) {
      return returnValidationErrors(acceptInviteSchema, {
        _errors: ["Convite já utilizado"],
      });
    }

    if (invite.expiresAt < new Date()) {
      return returnValidationErrors(acceptInviteSchema, {
        _errors: ["Convite expirado"],
      });
    }

    if (!invite.companyId || !invite.roleId || !invite.jobRoleId) {
      return returnValidationErrors(acceptInviteSchema, {
        _errors: ["Convite incompleto"],
      });
    }

    if (session.user.email.toLowerCase() !== invite.email.toLowerCase()) {
      return returnValidationErrors(acceptInviteSchema, {
        _errors: ["Este convite não pertence ao usuário autenticado"],
      });
    }

    const [existingUser] = await db
      .select({
        id: userTable.id,
        companyId: userTable.companyId,
      })
      .from(userTable)
      .where(eq(userTable.id, session.user.id))
      .limit(1);

    if (!existingUser) {
      return returnValidationErrors(acceptInviteSchema, {
        _errors: ["Usuário não encontrado no auth"],
      });
    }

    if (existingUser.companyId && existingUser.companyId !== invite.companyId) {
      return returnValidationErrors(acceptInviteSchema, {
        _errors: ["Esta conta já está vinculada a outra empresa"],
      });
    }

    await db.transaction(async (tx) => {
      const updatedInvite = await tx
        .update(inviteTable)
        .set({ acceptedAt: new Date() })
        .where(
          and(eq(inviteTable.id, invite.id), isNull(inviteTable.acceptedAt)),
        )
        .returning({ id: inviteTable.id });

      if (!updatedInvite.length) {
        throw new DomainError("INVALID_STATE", "Convite já utilizado");
      }

      await tx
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
        .where(
          and(
            eq(userTable.id, session.user.id),
            eq(userTable.email, session.user.email),
          ),
        );
    });

    invalidate(invite.companyId, "inviteAccepted");
    return { success: true };
  });
