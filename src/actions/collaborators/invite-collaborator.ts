"use server";

import { db } from "@/db";
import { inviteTable } from "@/db/schema";
import { actionClient } from "@/lib/action-client";
import { can } from "@/lib/can";
import { inviteCollaboratorSchema } from "./schema";
import { randomUUID } from "crypto";
import { addDays } from "date-fns";
import { sendInviteEmail } from "@/lib/email/send-invite";
import { returnValidationErrors } from "next-safe-action";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { revalidateTag } from "next/cache";

export const inviteCollaborator = actionClient
  .inputSchema(inviteCollaboratorSchema)
  .action(async ({ parsedInput }) => {
    const manager = await requireServerUser();

    if (!(await can(manager.id, "user:manage", { companyId: manager.companyId }))) {
      returnValidationErrors(inviteCollaboratorSchema, {
        _errors: ["Unauthorized"],
      });
    }

    const token = randomUUID();
    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite?token=${token}`;

    await db.insert(inviteTable).values({
      id: randomUUID(),
      email: parsedInput.email,
      companyId: manager.companyId,
      sectorId: parsedInput.sectorId,
      roleId: parsedInput.roleId,
      jobRoleId: parsedInput.jobRoleId,
      token,
      expiresAt: addDays(new Date(), 2),
    });

    try {
      await sendInviteEmail({
        email: parsedInput.email,
        inviteUrl,
        company: {
          id: manager.company.id,
          name: manager.company.name,
        },
      });
    } catch {
      return { serverError: "Falha ao enviar email" };
    }

    revalidateTag(`invites:${manager.companyId}`, 'max');
    revalidateTag(`dashboard:${manager.companyId}`, 'max');

    return { success: true };
  });
