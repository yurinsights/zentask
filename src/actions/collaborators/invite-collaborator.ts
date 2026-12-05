"use server";

import { db } from "@/db";
import { inviteTable, userTable } from "@/db/schema";
import { actionClient } from "@/lib/action-client";
import { can } from "@/lib/can";
import { cacheTags } from "@/lib/cache-tags";
import { inviteCollaboratorSchema } from "./schema";
import { randomUUID } from "crypto";
import { addDays } from "date-fns";
import { eq } from "drizzle-orm";
import { sendInviteEmail } from "@/lib/email/send-invite";
import { returnValidationErrors } from "next-safe-action";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { validateCollaboratorRelations } from "@/helpers/server/collaborators/validate-collaborator-relations";
import { revalidateTag } from "next/cache";

export const inviteCollaborator = actionClient
  .inputSchema(inviteCollaboratorSchema)
  .action(async ({ parsedInput }) => {
    const manager = await requireServerUser();

    if (!(await can(manager.id, "user:manage", { companyId: manager.companyId }))) {
      return returnValidationErrors(inviteCollaboratorSchema, {
        _errors: ["Unauthorized"],
      });
    }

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
    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite?token=${token}`;

    try {
      await db.transaction(async (tx) => {
        await tx.insert(inviteTable).values({
          id: randomUUID(),
          email: normalizedEmail,
          companyId: manager.companyId,
          sectorId: parsedInput.sectorId,
          roleId: parsedInput.roleId,
          jobRoleId: parsedInput.jobRoleId,
          token,
          expiresAt: addDays(new Date(), 2),
        });

        await sendInviteEmail({
          email: normalizedEmail,
          inviteUrl,
          company: {
            id: manager.company.id,
            name: manager.company.name,
          },
        });
      });
    } catch {
      return { serverError: "Falha ao enviar email" };
    }

    revalidateTag(`invites:${manager.companyId}`, 'max');
    revalidateTag(cacheTags.dashboard(manager.companyId), 'max');

    return { success: true };
  });
