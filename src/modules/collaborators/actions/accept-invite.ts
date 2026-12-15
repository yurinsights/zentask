"use server";

import { hashPassword } from "better-auth/crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import {
  accountTable,
  companyTable,
  inviteTable,
  userTable,
} from "@/db/schema";
import { publicActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { DomainError } from "@/server/errors";
import { validateCollaboratorRelations } from "../queries/validate-collaborator-relations";
import { acceptInviteSchema } from "../schemas/accept-invite";

export const acceptInvite = publicActionClient
  .inputSchema(acceptInviteSchema)
  .action(async ({ parsedInput: { token, name, password } }) => {
    const [pending] = await db
      .select({ id: inviteTable.id })
      .from(inviteTable)
      .where(and(
        eq(inviteTable.token, token),
        isNull(inviteTable.acceptedAt),
        gt(inviteTable.expiresAt, new Date()),
      ));
    if (!pending) throw new DomainError("INVALID_STATE", "Convite inválido ou expirado.");

    // Hash outside the transaction. Only the conditional update can consume the token.
    const passwordHash = await hashPassword(password);
    const companyId = await db.transaction(async (tx) => {
      const now = new Date();
      const [invite] = await tx.update(inviteTable)
        .set({ acceptedAt: now })
        .where(and(
          eq(inviteTable.id, pending.id),
          eq(inviteTable.token, token),
          isNull(inviteTable.acceptedAt),
          gt(inviteTable.expiresAt, now),
        ))
        .returning();

      if (!invite) throw new DomainError("INVALID_STATE", "Convite inválido ou expirado.");

      const [company] = await tx.select({ id: companyTable.id })
        .from(companyTable)
        .where(and(
          eq(companyTable.id, invite.companyId),
          eq(companyTable.isActive, true),
        ));
      if (!company || !(await validateCollaboratorRelations(invite.companyId, invite, tx))) {
        throw new DomainError("INVALID_STATE", "Solicite um novo convite à empresa.");
      }

      const [user] = await tx.insert(userTable).values({
        id: crypto.randomUUID(),
        email: invite.email.trim().toLowerCase(),
        emailVerified: true,
        name,
        companyId: invite.companyId,
        jobRoleId: invite.jobRoleId,
        roleId: invite.roleId,
        sectorId: invite.sectorId,
      }).onConflictDoNothing().returning({ id: userTable.id });
      if (!user) throw new DomainError("INVALID_STATE", "Já existe uma conta para este e-mail.");

      await tx.insert(accountTable).values({
        id: crypto.randomUUID(),
        userId: user.id,
        providerId: "credential",
        accountId: user.id,
        password: passwordHash,
      });
      return invite.companyId;
    });

    invalidate(companyId, "inviteAccepted");
    return { success: true };
  });
