"use server";

import { db } from "@/db";
import { jobRoleTable } from "@/db/schema";
import { createSchema } from "../schemas/create-company-jobrole";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { DomainError } from "@/server/errors";

export const createCompanyJobRole = permissionActionClient("user:manage")
  .inputSchema(createSchema)
  .action(async ({ ctx, parsedInput }) => {
    const [created] = await db
      .insert(jobRoleTable)
      .values({ id: crypto.randomUUID(), companyId: ctx.companyId, name: parsedInput.name })
      .onConflictDoNothing()
      .returning({ id: jobRoleTable.id });
    if (!created) {
      throw new DomainError("INVALID_STATE", "Já existe um cargo com esse nome.");
    }
    invalidate(ctx.companyId, "jobRoleCreated");
    return { success: true };
  });
