"use server";

import { db } from "@/db";
import { sectorTable } from "@/db/schema";
import { insertTicket } from "../insert-ticket";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { and, eq } from "drizzle-orm";
import { returnValidationErrors } from "next-safe-action";
import { inputSchema } from "../schemas/create-ticket";

export const createTicket = permissionActionClient("ticket:create")
  .inputSchema(inputSchema)
  .action(async ({ ctx: { user }, parsedInput: { title, description, priority, sectorId } }) => {
    const [sector] = await db
      .select({ id: sectorTable.id })
      .from(sectorTable)
      .where(
        and(eq(sectorTable.id, sectorId), eq(sectorTable.companyId, user.companyId)),
      )
      .limit(1);

    if (!sector) {
      return returnValidationErrors(inputSchema, {
        _errors: ["Setor inválido para esta empresa"],
      });
    }

    await insertTicket(db, user, { title, description, priority, sectorId });
    invalidate(user.companyId, "ticketCreated");
    return { success: true };
  });
