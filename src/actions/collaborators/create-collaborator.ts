"use server";

import { db } from "@/db";
import { userTable } from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { actionClient } from "@/lib/action-client";
import { can } from "@/lib/can";
import { randomUUID } from "crypto";
import { returnValidationErrors } from "next-safe-action";
import z from "zod";

const inputSchema = z.object({
  name: z.string().min(2),
  email: z.email("Invalid email address"),
  role: z.string(),
  jobRole: z.string(),
});

export const createCollaborator = actionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput: { name, email, role: roleId, jobRole: jobRoleId } }) => {
    const currentUser = await getServerUser();

    if (!currentUser) {
      returnValidationErrors(inputSchema, {
        _errors: ["Unauthorized"],
      });
    }

    const allowed = await can(currentUser.id, "user:manage", {
      companyId: currentUser.companyId,
    });

    if (!allowed) {
      returnValidationErrors(inputSchema, {
        _errors: ["Unauthorized"],
      });
    }

    const collaborator = await db.insert(userTable).values({
      id: randomUUID(),
      name: name,
      email: email,
      companyId: currentUser.companyId,
      roleId,
      jobRoleId,
      isActive: true,
      emailVerified: false,
    });

    return collaborator;
  });
