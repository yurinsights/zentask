"use server";

import { checkActiveAssignments } from "@/modules/tickets/mutations";

import { permissionActionClient } from "@/server/action-clients";
import { db } from "@/db";
import { sessionTable, userTable } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { invalidate } from "@/server/cache";
import { deactivateUserSchema } from "../schemas/deactivate-collaborator";
import { returnValidationErrors } from "next-safe-action";

export const deactivateCollaborator = permissionActionClient("user:manage")
  .inputSchema(deactivateUserSchema)
  .action(async ({ ctx: { user: manager }, parsedInput }) => {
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
            eq(userTable.isActive, true),
          ),
        )
        .returning({ id: userTable.id });

      if (!rows.length) {
        return rows;
      }

      await checkActiveAssignments(tx, manager.companyId, parsedInput.id);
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

    invalidate(manager.companyId, "collaboratorChanged");
    return { success: true };
  });

export const reactivateCollaborator = permissionActionClient("user:manage")
  .inputSchema(deactivateUserSchema)
  .action(async ({ ctx: { companyId }, parsedInput }) => {
    const [updated] = await db.update(userTable)
      .set({ isActive: true, updatedAt: new Date() })
      .where(and(
        eq(userTable.id, parsedInput.id),
        eq(userTable.companyId, companyId),
        eq(userTable.isActive, false),
      ))
      .returning({ id: userTable.id });

    if (!updated) {
      return returnValidationErrors(deactivateUserSchema, {
        _errors: ["Colaborador inativo não encontrado. Atualize a lista."],
      });
    }
    invalidate(companyId, "collaboratorChanged");
    return { success: true };
  });
