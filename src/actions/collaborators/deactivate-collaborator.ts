"use server";

import { actionClient } from "@/lib/action-client";
import { db } from "@/db";
import { userTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { can } from "@/lib/can";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { returnValidationErrors } from "next-safe-action";
import { requireServerUser } from "@/helpers/server/user/require-server-user";

const deactivateUserSchema = z.object({
  id: z.string().uuid(),
});

export const deactivateCollaborator = actionClient
  .inputSchema(deactivateUserSchema)
  .action(async ({ parsedInput }) => {
    const manager = await requireServerUser();

    if (
      !(await can(manager.id, "user:manage", {
        companyId: manager.companyId,
      }))
    ) {
      return returnValidationErrors(deactivateUserSchema, {
        _errors: ["Unauthorized"],
      });
    }

    await db
      .update(userTable)
      .set({
        isActive: false,
      })
      .where(eq(userTable.id, parsedInput.id));

    revalidateTag(`collaborators:${manager.companyId}`, 'max');
    revalidateTag(`sectors:${manager.companyId}`, 'max');
    revalidateTag(`dashboard:${manager.companyId}`, 'max');
  });