"use server";

import { db } from "@/db";
import { sectorTable } from "@/db/schema";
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

export const createCompanySector = actionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput: { name } }) => {
    const currentUser = await getServerUser();

    if (!currentUser) {
      returnValidationErrors(inputSchema, {
        _errors: ["Unauthorized"],
      });
    }

    const isExisting = await db.query.sectorTable.findFirst({
      where: and(
        eq(sectorTable.companyId, currentUser.companyId),
        eq(sectorTable.name, name)
      ),
    });

    if (isExisting) {
      returnValidationErrors(inputSchema, {
        _errors: ["Sector with this name already exists."],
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

    const sector = await db.insert(sectorTable).values({
      id: randomUUID(),
      name: name,
      companyId: currentUser.companyId,
    });

    return sector;
  });
