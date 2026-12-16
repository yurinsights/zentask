"use server";

import { env } from "@/server/env";
import { DomainError } from "@/server/errors";
import { db } from "@/db";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { inviteCollaboratorSchema } from "../schemas/invite-collaborator";
import { issueInvitation } from "../invitations";
import { sendInviteEmail } from "@/lib/email/send-invite";

export const inviteCollaborator = permissionActionClient("user:manage")
  .inputSchema(inviteCollaboratorSchema)
  .action(async ({ ctx: { user: manager }, parsedInput }) => {
    if (env.RESEND_API_KEY === "disabled") {
      throw new DomainError("DELIVERY_FAILED", "O envio de convites por e-mail está desativado nesta instalação.");
    }
    const result = await issueInvitation(db, manager.companyId, parsedInput, ({ id, email, token }) =>
      sendInviteEmail({
        inviteId: id,
        email,
        inviteUrl: `${env.NEXT_PUBLIC_APP_URL}/invite?token=${token}`,
        company: { id: manager.companyId, name: manager.company.name },
      }),
    );
    invalidate(manager.companyId, "inviteSent");
    return result;
  });
