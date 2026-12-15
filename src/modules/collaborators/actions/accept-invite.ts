"use server";

import { db } from "@/db";
import { publicActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { redeemInvitation } from "../invitations";
import { acceptInviteSchema } from "../schemas/accept-invite";

export const acceptInvite = publicActionClient
  .inputSchema(acceptInviteSchema)
  .action(async ({ parsedInput }) => {
    const companyId = await redeemInvitation(db, parsedInput);
    invalidate(companyId, "inviteAccepted");
    return { success: true };
  });
