"use server";

import { actionClient } from "@/lib/action-client";
import { db } from "@/db";
import { sessionTable, userTable } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { can } from "@/lib/can";
import { cacheTags } from "@/lib/cache-tags";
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

    if (parsedInput.id === manager.id) {
      return returnValidationErrors(deactivateUserSchema, {
        _errors: ["Você não pode desativar sua própria conta"],
      });
    }

    const updated = await db.transaction(async (tx) => {
      const rows = await tx
        .update(userTable)
        .set({
          isActive: false,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(userTable.id, parsedInput.id),
            eq(userTable.companyId, manager.companyId),
          ),
        )
        .returning({ id: userTable.id });

      if (!rows.length) {
        return rows;
      }

      await tx
        .delete(sessionTable)
        .where(eq(sessionTable.userId, parsedInput.id));

      return rows;
    });

    if (!updated.length) {
      return returnValidationErrors(deactivateUserSchema, {
        _errors: ["Colaborador não encontrado"],
      });
    }

    revalidateTag(cacheTags.collaborators(manager.companyId), 'max');
    revalidateTag(cacheTags.sectors(manager.companyId), 'max');
    revalidateTag(cacheTags.dashboard(manager.companyId), 'max');
  });