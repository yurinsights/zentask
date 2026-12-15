"use server";

import { db } from "@/db";
import {
  companyTicketCounterTable,
  sectorTable,
  ticketTable,
} from "@/db/schema";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { randomUUID } from "crypto";
import { and, eq, sql } from "drizzle-orm";
import { returnValidationErrors } from "next-safe-action";
import { revalidatePath } from "next/cache";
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

    await db.transaction(async (tx) => {
      const [counter] = await tx
        .insert(companyTicketCounterTable)
        .values({ companyId: user.companyId, lastSeq: 1 })
        .onConflictDoUpdate({
          target: companyTicketCounterTable.companyId,
          set: { lastSeq: sql`${companyTicketCounterTable.lastSeq} + 1` },
        })
        .returning({ lastSeq: companyTicketCounterTable.lastSeq });

      const ticketNumber = `TCKT-${counter.lastSeq}`;

      await tx.insert(ticketTable).values({
        id: randomUUID(),
        title,
        ticketNumber,
        description,
        companyId: user.companyId,
        sectorId,
        status: "OPEN",
        createdById: user.id,
        priority,
        createdAt: new Date(),
      });
    });

    invalidate(user.companyId, "ticketChanged");
    revalidatePath(`/${user.company.slug}/tickets/all-tickets`);
    revalidatePath(`/${user.company.slug}/tickets/board`);
    revalidatePath(`/${user.company.slug}/dashboard`);
    revalidatePath(`/${user.company.slug}/reports`);
    return { success: true };
  });
