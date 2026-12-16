"use server";

import { hashPassword } from "better-auth/crypto";
import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { accountTable, inviteTable, userTable } from "@/db/schema";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { DomainError } from "@/server/errors";
import { validateCollaboratorRelations } from "../queries/validate-collaborator-relations";
import { inviteCollaboratorSchema } from "../schemas/invite-collaborator";

const schema = inviteCollaboratorSchema.omit({ replaceId: true }).extend({
  name: z.string().trim().min(2, "Informe o nome do colaborador.").max(100),
  password: z.string().min(8, "Use pelo menos 8 caracteres.").max(128),
});

export const createCollaborator = permissionActionClient("user:manage")
  .inputSchema(schema)
  .action(async ({ ctx: { user }, parsedInput }) => {
    const { companyId } = user;
    const { name, roleId, jobRoleId, sectorId } = parsedInput;
    const email = parsedInput.email.toLowerCase();
    const password = await hashPassword(parsedInput.password);
    await db.transaction(async tx => {
      if (!await validateCollaboratorRelations(companyId, parsedInput, tx)) {
        throw new DomainError("INVALID_STATE", "Confira o setor, cargo e função desta empresa.");
      }
      const id = crypto.randomUUID();
      const [created] = await tx.insert(userTable).values({
        id, name, email, companyId, roleId, jobRoleId, sectorId: sectorId || null,
        isActive: true, emailVerified: false,
      }).onConflictDoNothing().returning({ id: userTable.id });
      if (!created) throw new DomainError("INVALID_STATE", "Já existe uma conta com esse e-mail.");
      await tx.insert(accountTable).values({
        id: crypto.randomUUID(), userId: id, accountId: id, providerId: "initial-password", password,
      });
      await tx.update(inviteTable).set({ cancelledAt: new Date() }).where(and(
        eq(inviteTable.companyId, companyId), sql`lower(btrim(${inviteTable.email})) = ${email}`,
        isNull(inviteTable.acceptedAt), isNull(inviteTable.cancelledAt),
      ));
    });
    invalidate(companyId, "inviteAccepted");
    return { success: true };
  });
