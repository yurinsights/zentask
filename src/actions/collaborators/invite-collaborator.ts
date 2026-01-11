"use server";

import { db } from "@/db";
import { inviteTable } from "@/db/schema";
import { actionClient } from "@/lib/action-client";
import { can } from "@/lib/can";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { inviteCollaboratorSchema } from "./schema";
import { randomUUID } from "crypto";
import { addDays } from "date-fns";
import { sendInviteEmail } from "@/lib/email/send-invite";
import { returnValidationErrors } from "next-safe-action";

export const inviteCollaborator = actionClient
  .inputSchema(inviteCollaboratorSchema)
  .action(async ({ parsedInput }) => {
    const admin = await getServerUser();

    if (!(await can(admin.id, "user:manage", { companyId: admin.companyId }))) {
      returnValidationErrors(inviteCollaboratorSchema, {
        _errors: ["Unauthorized"],
      });
    }

    const token = randomUUID();
    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite?token=${token}`;

    await db.insert(inviteTable).values({
      id: randomUUID(),
      email: parsedInput.email,
      companyId: admin.companyId,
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
          id: admin.company.id,
          name: admin.company.name,
        },
      });
    } catch {
      return { serverError: "Falha ao enviar email" };
    }

    return { success: true };
  });
