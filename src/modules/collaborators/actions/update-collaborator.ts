"use server";

import { checkActiveAssignments } from "@/modules/tickets/mutations";

import { permissionActionClient } from "@/server/action-clients";
import { db } from "@/db";
import { userTable } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { invalidate } from "@/server/cache";
import { returnValidationErrors } from "next-safe-action";
import { updateCollaboratorSchema } from "../schemas/update-collaborator";
import { validateCollaboratorRelations } from "../queries/validate-collaborator-relations";

export const updateCollaborator = permissionActionClient("user:manage")
  .inputSchema(updateCollaboratorSchema)
  .action(async ({ ctx: { user: manager }, parsedInput }) => {
    const validRelations = await validateCollaboratorRelations(
      manager.companyId,
      {
        roleId: parsedInput.roleId,
        jobRoleId: parsedInput.jobRoleId,
        sectorId: parsedInput.sectorId,
      },
      db,
    );

    if (!validRelations) {
      return returnValidationErrors(updateCollaboratorSchema, {
        _errors: ["Dados inválidos para esta empresa"],
      });
    }

    const updated = await db.transaction(async (tx) => {
      const rows = await tx
        .update(userTable)
        .set({
          name: parsedInput.name,
          roleId: parsedInput.roleId,
          jobRoleId: parsedInput.jobRoleId,
          sectorId: parsedInput.sectorId === "" ? null : parsedInput.sectorId,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(userTable.id, parsedInput.id),
            eq(userTable.companyId, manager.companyId),
          ),
        )
        .returning({ id: userTable.id });
      if (rows.length)
        await checkActiveAssignments(tx, manager.companyId, parsedInput.id);
      return rows;
    });

    if (!updated.length) {
      return returnValidationErrors(updateCollaboratorSchema, {
        _errors: ["Colaborador não encontrado"],
      });
    }

    invalidate(manager.companyId, "collaboratorChanged");
    return { success: true };
  });
