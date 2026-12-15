"use server";

import { env } from "@/server/env";
import { db } from "@/db";
import { inviteTable, userTable } from "@/db/schema";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { inviteCollaboratorSchema } from "../schemas/invite-collaborator";
import { randomUUID } from "crypto";
import { addDays } from "date-fns";
import { DomainError } from "@/server/errors";
import { logFailure } from "@/server/logger";
import { and, eq, isNull } from "drizzle-orm";
import { sendInviteEmail } from "@/lib/email/send-invite";
import { returnValidationErrors } from "next-safe-action";
import { validateCollaboratorRelations } from "../queries/validate-collaborator-relations";

export const inviteCollaborator = permissionActionClient("user:manage")
  .inputSchema(inviteCollaboratorSchema)
  .action(async ({ ctx: { user: manager }, parsedInput }) => {
    const normalizedEmail = parsedInput.email.trim().toLowerCase();

    const [existingUser] = await db
      .select({ id: userTable.id })
      .from(userTable)
      .where(eq(userTable.email, normalizedEmail))
      .limit(1);

    if (existingUser) {
      return returnValidationErrors(inviteCollaboratorSchema, {
        _errors: ["Já existe um usuário cadastrado com este e-mail"],
      });
    }

    const validRelations = await validateCollaboratorRelations(
      manager.companyId,
      {
        roleId: parsedInput.roleId,
        jobRoleId: parsedInput.jobRoleId,
        sectorId: parsedInput.sectorId,
      },
    );

    if (!validRelations) {
      return returnValidationErrors(inviteCollaboratorSchema, {
        _errors: ["Setor, cargo ou função inválidos para esta empresa"],
      });
    }

    const token = randomUUID();
    const inviteUrl = `${env.NEXT_PUBLIC_APP_URL}/invite?token=${token}`;

    const id = randomUUID();
    await db.insert(inviteTable).values({
      id,
      email: normalizedEmail,
      companyId: manager.companyId,
      sectorId: parsedInput.sectorId || null,
      roleId: parsedInput.roleId,
      jobRoleId: parsedInput.jobRoleId,
      token,
      expiresAt: addDays(new Date(), 2),
    });

    try {
      await sendInviteEmail({
        email: normalizedEmail,
        inviteUrl,
        company: { id: manager.companyId, name: manager.company.name },
      });
    } catch (error) {
      logFailure("send-invite", error, manager.companyId);
      await db.delete(inviteTable).where(and(
        eq(inviteTable.id, id),
        eq(inviteTable.companyId, manager.companyId),
        isNull(inviteTable.acceptedAt),
      ));
      throw new DomainError("DELIVERY_FAILED", "Falha ao enviar o convite. Tente novamente.");
    }

    invalidate(manager.companyId, "inviteSent");

    return { success: true };
  });
