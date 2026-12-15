"use server";

import { db } from "@/db";
import { sectorTable } from "@/db/schema";
import { createSchema } from "../schemas/create-company-sector";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { DomainError } from "@/server/errors";

export const createCompanySector = permissionActionClient("user:manage")
  .inputSchema(createSchema)
  .action(async ({ ctx, parsedInput }) => {
    const [created] = await db
      .insert(sectorTable)
      .values({ id: crypto.randomUUID(), companyId: ctx.companyId, name: parsedInput.name })
      .onConflictDoNothing()
      .returning({ id: sectorTable.id });
    if (!created) {
      throw new DomainError("INVALID_STATE", "Já existe um setor com esse nome.");
    }
    invalidate(ctx.companyId, "sectorCreated");
    return { success: true };
  });
