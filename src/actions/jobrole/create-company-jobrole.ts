"use server";

import { db } from "@/db";
import { jobRoleTable } from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { actionClient } from "@/lib/action-client";
import { can } from "@/lib/can";
import { cacheTags } from "@/lib/cache-tags";
import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { returnValidationErrors } from "next-safe-action";
import { revalidateTag } from "next/cache";
import z from "zod";

const inputSchema = z.object({
  name: z.string().min(2),
});

export const createCompanyJobRole = actionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput: { name } }) => {
    const manager = await getServerUser();

    if (!manager) {
      returnValidationErrors(inputSchema, {
        _errors: ["Unauthorized"],
      });
    }

    if (
      !(await can(manager.id, "user:manage", { companyId: manager.companyId }))
    ) {
      returnValidationErrors(inputSchema, {
        _errors: ["Unauthorized"],
      });
    }
    const isExisting = await db.query.jobRoleTable.findFirst({
      where: and(
        eq(jobRoleTable.companyId, manager.companyId),
        eq(jobRoleTable.name, name)
      ),
    });

    if (isExisting) {
      returnValidationErrors(inputSchema, {
        _errors: ["Job role with this name already exists."],
      });
    }

    const allowed = await can(manager.id, "user:manage", {
      companyId: manager.companyId,
    });

    if (!allowed) {
      returnValidationErrors(inputSchema, {
        _errors: ["Unauthorized"],
      });
    }

    await db.insert(jobRoleTable).values({
      id: randomUUID(),
      name: name,
      companyId: manager.companyId,
    });

    revalidateTag(cacheTags.jobRoles(manager.companyId), 'max');
    revalidateTag(cacheTags.dashboard(manager.companyId), 'max');
  });
