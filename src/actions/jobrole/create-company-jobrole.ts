"use server";

import { db } from "@/db";
import { jobRoleTable } from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { actionClient } from "@/lib/action-client";
import { can } from "@/lib/can";
import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { returnValidationErrors } from "next-safe-action";
import z from "zod";

const inputSchema = z.object({
  name: z.string().min(2),
});

export const createCompanyJobRole = actionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput: { name } }) => {
    const currentUser = await getServerUser();

    if (!currentUser) {
      returnValidationErrors(inputSchema, {
        _errors: ["Unauthorized"],
      });
    }

    const isExisting = await db.query.jobRoleTable.findFirst({
      where: and(
        eq(jobRoleTable.companyId, currentUser.companyId),
        eq(jobRoleTable.name, name)
      ),
    });

    if (isExisting) {
      returnValidationErrors(inputSchema, {
        _errors: ["Job role with this name already exists."],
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

    const jobRole = await db.insert(jobRoleTable).values({
      id: randomUUID(),
      name: name,
      companyId: currentUser.companyId,
    });

    return jobRole;
  });
