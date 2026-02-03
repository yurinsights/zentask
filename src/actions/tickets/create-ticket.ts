"use server";

import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { actionClient } from "@/lib/action-client";
import { randomUUID } from "crypto";
import { returnValidationErrors } from "next-safe-action";
import { revalidateTag } from "next/cache";
import z from "zod";

const inputSchema = z.object({
  title: z.string().min(3, "O título deve ter ao menos 5 caracteres"),
  description: z
    .string()
    .min(10, "A descrição deve ter ao menos 10 caracteres"),
  priority: z.enum(["low", "medium", "high"]),
});

export const createTicket = actionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput: { title, description, priority } }) => {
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

    const lastTicket = await db.query.ticketTable.findFirst({
      where: (t, { eq }) => eq(t.companyId, user.companyId),
      orderBy: (t, { desc }) => desc(t.createdAt),
    });

    const lastNumber = lastTicket
      ? Number(lastTicket.ticketNumber?.replace("TCKT-", ""))
      : 0;

    const ticketNumber = `TCKT-${lastNumber + 1}`;

    await db
      .insert(ticketTable)
      .values({
        id: randomUUID(),
        title,
        ticketNumber,
        description,
        companyId: user.companyId,
        sectorId: user.sectorId,
        status: "OPEN",
        createdById: user.id,
        priority,
        createdAt: new Date(),
      })
      .returning();

    revalidateTag(`tickets:${user.companyId}`, {});
    revalidateTag(`tickets:${user.companyId}:user:${user.id}`, {});
  });
