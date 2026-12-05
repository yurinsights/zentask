"use server";

import { actionClient } from "@/lib/action-client";
import { db } from "@/db";
import { userTable } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { can } from "@/lib/can";
import { cacheTags } from "@/lib/cache-tags";
import { returnValidationErrors } from "next-safe-action";
import { updateCollaboratorSchema } from "./schema";
import { revalidateTag } from "next/cache";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { validateCollaboratorRelations } from "@/helpers/server/collaborators/validate-collaborator-relations";

export const updateCollaborator = actionClient
  .inputSchema(updateCollaboratorSchema)
  .action(async ({ parsedInput }) => {
    const manager = await requireServerUser();

    if (
      !(await can(manager.id, "user:manage", {
        companyId: manager.companyId,
      }))
    ) {
      return returnValidationErrors(updateCollaboratorSchema, {
        _errors: ["Unauthorized"],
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
      return returnValidationErrors(updateCollaboratorSchema, {
        _errors: ["Dados inválidos para esta empresa"],
      });
    }

    const updated = await db
      .update(userTable)
      .set({
        name: parsedInput.name,
        roleId: parsedInput.roleId,
        jobRoleId: parsedInput.jobRoleId,
        sectorId: parsedInput.sectorId,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(userTable.id, parsedInput.id),
          eq(userTable.companyId, manager.companyId),
        ),
      )
      .returning({ id: userTable.id });

    if (!updated.length) {
      return returnValidationErrors(updateCollaboratorSchema, {
        _errors: ["Colaborador não encontrado"],
      });
    }

    revalidateTag(cacheTags.collaborators(manager.companyId), 'max');
    revalidateTag(cacheTags.sectors(manager.companyId), 'max');
    revalidateTag(cacheTags.dashboard(manager.companyId), 'max');
  });
