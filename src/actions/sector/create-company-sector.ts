"use server";

import { db } from "@/db";
import { sectorTable } from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { actionClient } from "@/lib/action-client";
import { can } from "@/lib/can";
import { cacheTags } from "@/lib/cache-tags";
import { randomUUID } from "crypto";
import { and, eq, sql } from "drizzle-orm";
import { returnValidationErrors } from "next-safe-action";
import { revalidateTag } from "next/cache";
import z from "zod";

const inputSchema = z.object({
  name: z.string().trim().min(2),
});

export const createCompanySector = actionClient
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

    const isExisting = await db.query.sectorTable.findFirst({
      where: and(
        eq(sectorTable.companyId, manager.companyId),
        sql`lower(${sectorTable.name}) = ${name.toLowerCase()}`
      ),
    });

    if (isExisting) {
      returnValidationErrors(inputSchema, {
        _errors: ["Sector with this name already exists."],
      });
    }

    await db.insert(sectorTable).values({
      id: randomUUID(),
      name: name,
      companyId: manager.companyId,
    });

    revalidateTag(cacheTags.sectors(manager.companyId), 'max');
    revalidateTag(cacheTags.dashboard(manager.companyId), 'max');
  });
