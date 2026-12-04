"use server";

import { db } from "@/db";
import { sectorTable, ticketTable } from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { actionClient } from "@/lib/action-client";
import { can } from "@/lib/can";
import { randomUUID } from "crypto";
import { and, desc, eq, sql } from "drizzle-orm";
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

    const [row] = await db
      .select({
        seq: sql<number>`
          CAST(
            NULLIF(
              REGEXP_REPLACE(${ticketTable.ticketNumber}, '\\D', '', 'g'),
              ''
            ) AS INTEGER
          )
        `,
      })
      .from(ticketTable)
      .where(eq(ticketTable.companyId, user.companyId))
      .orderBy(
        desc(sql`
          CAST(
            NULLIF(
              REGEXP_REPLACE(${ticketTable.ticketNumber}, '\\D', '', 'g'),
              ''
            ) AS INTEGER
          )
        `),
      )
      .limit(1);

    const lastNumber = row?.seq ?? 0;
    const ticketNumber = `TCKT-${lastNumber + 1}`;

    if (!ticketNumber) {
      return returnValidationErrors(inputSchema, {
        _errors: ["Não foi possível gerar o número do chamado"],
      });
    }

    await db
      .insert(ticketTable)
      .values({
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
      })
      .returning();

    revalidateTag(`tickets:${user.companyId}`, 'max');
    revalidateTag(`dashboard:${user.companyId}`, 'max');
    revalidateTag(`tickets:${user.companyId}:user:${user.id}`, 'max');
    revalidateTag(`sectors:${user.companyId}`, 'max');
    refresh();
  });
