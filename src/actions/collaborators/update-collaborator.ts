"use server";

import { actionClient } from "@/lib/action-client";
import { db } from "@/db";
import { userTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { can } from "@/lib/can";
import { returnValidationErrors } from "next-safe-action";
import { updateCollaboratorSchema } from "./schema";
import { revalidateTag } from "next/cache";

export const updateCollaborator = actionClient
  .inputSchema(updateCollaboratorSchema)
  .action(async ({ parsedInput }) => {
    const manager = await getServerUser();

    if (
      !(await can(manager.id, "user:manage", {
        companyId: manager.companyId,
      }))
    ) {
      return returnValidationErrors(updateCollaboratorSchema, {
        _errors: ["Unauthorized"],
      });
    }

    await db
      .update(userTable)
      .set({
        name: parsedInput.name,
        roleId: parsedInput.roleId,
        jobRoleId: parsedInput.jobRoleId,
        sectorId: parsedInput.sectorId,
      })
      .where(eq(userTable.id, parsedInput.id));

    revalidateTag("collaborators", {});
  });
