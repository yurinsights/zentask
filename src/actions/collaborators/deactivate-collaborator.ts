"use server";

import { actionClient } from "@/lib/action-client";
import { db } from "@/db";
import { sessionTable, userTable } from "@/db/schema";
import { and, eq } from "drizzle-orm";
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

    const updated = await db
      .update(userTable)
      .set({
        isActive: false,
      })
      .where(
        and(
          eq(userTable.id, parsedInput.id),
          eq(userTable.companyId, manager.companyId),
        ),
      )
      .returning({ id: userTable.id });

    if (!updated.length) {
      return returnValidationErrors(deactivateUserSchema, {
        _errors: ["Colaborador não encontrado"],
      });
    }

    await db
      .delete(sessionTable)
      .where(eq(sessionTable.userId, parsedInput.id));

    revalidateTag(`collaborators:${manager.companyId}`, 'max');
    revalidateTag(`sectors:${manager.companyId}`, 'max');
    revalidateTag(`dashboard:${manager.companyId}`, 'max');
  });