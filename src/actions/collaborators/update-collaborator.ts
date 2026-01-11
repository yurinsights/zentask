"use server";

import { actionClient } from "@/lib/action-client";
import { db } from "@/db";
import { userTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { can } from "@/lib/can";
import { returnValidationErrors } from "next-safe-action";
import z from "zod";

const updateCollaboratorSchema = z.object({
  id: z.string(),
  name: z.string().min(2),
  roleId: z.string(),
  jobRoleId: z.string().optional(),
});

export const updateCollaborator = actionClient
  .inputSchema(updateCollaboratorSchema)
  .action(async ({ parsedInput }) => {
    const manager = await getServerUser();

    if (
      !(await can(manager.id, "user:manage", {
        companyId: manager.companyId,
      }))
    ) {
      returnValidationErrors(updateCollaboratorSchema, {
        _errors: ["Unauthorized"],
      });
    }

    await db
      .update(userTable)
      .set({
        name: parsedInput.name,
        roleId: parsedInput.roleId,
        jobRoleId: parsedInput.jobRoleId,
      })
      .where(eq(userTable.id, parsedInput.id));
  });
