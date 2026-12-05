"use server";

import { db } from "@/db";
import {
  companyTicketCounterTable,
  sectorTable,
  ticketTable,
} from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { actionClient } from "@/lib/action-client";
import { can } from "@/lib/can";
import { randomUUID } from "crypto";
import { and, eq, sql } from "drizzle-orm";
import { returnValidationErrors } from "next-safe-action";
import { revalidateTag, refresh } from "next/cache";
import z from "zod";

const inputSchema = z.object({
  title: z.string().min(3, "O título deve ter ao menos 5 caracteres"),
  description: z
    .string()
    .min(10, "A descrição deve ter ao menos 10 caracteres"),
  priority: z.enum(["low", "medium", "high"]),
  sectorId: z.string().uuid("Setor inválido"),
});

export const createTicket = actionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput: { title, description, priority, sectorId } }) => {
    const user = await getServerUser();

    if (!user) {
      throw new Error("Unauthorized");
    }

    if (!user.companyId) {
      return returnValidationErrors(inputSchema, {
        _errors: ["Usuário sem empresa definida"],
      });
    }

    if (!user.sectorId) {
      return returnValidationErrors(inputSchema, {
        _errors: ["Usuário sem setor definido"],
      });
    }

    const hasPermission = await can(user.id, "ticket:create", {
      companyId: user.companyId,
    });

    if (!hasPermission) {
      return returnValidationErrors(inputSchema, {
        _errors: ["Unauthorized"],
      });
    }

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

    revalidateTag(`tickets:${user.companyId}`, 'max');
    revalidateTag(`dashboard:${user.companyId}`, 'max');
    revalidateTag(`tickets:${user.companyId}:user:${user.id}`, 'max');
    revalidateTag(`sectors:${user.companyId}`, 'max');
    refresh();
  });
