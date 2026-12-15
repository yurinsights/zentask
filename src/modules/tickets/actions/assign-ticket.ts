"use server";

import { DomainError } from "@/server/errors";
import { db } from "@/db";
import { ticketAssignmentTable, userTable } from "@/db/schema";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { and, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { inputSchema } from "../schemas/assign-ticket";

export const assignTicket = permissionActionClient("ticket:assign")
  .inputSchema(inputSchema)
  .action(async ({ ctx: { user: technician }, parsedInput: { ticketId, userIds } }) => {
    const ticket = await db.query.ticketTable.findFirst({
      where: (t, { and, eq }) =>
        and(eq(t.id, ticketId), eq(t.companyId, technician.companyId)),
      columns: {
        id: true,
        createdById: true,
      },
    });

    if (!ticket) {
      throw new DomainError("NOT_FOUND", "Chamado não encontrado");
    }

    const uniqueUserIds = Array.from(new Set(userIds));
    const validUsers = await db
      .select({ id: userTable.id })
      .from(userTable)
      .where(
        and(
          inArray(userTable.id, uniqueUserIds),
          eq(userTable.companyId, technician.companyId),
          eq(userTable.isActive, true),
        ),
      );

    if (validUsers.length !== uniqueUserIds.length) {
      throw new DomainError("INVALID_STATE",
        "Um ou mais usuários são inválidos ou pertencem a outra empresa",
      );
    }

    const values = uniqueUserIds.map((userId) => ({
      id: crypto.randomUUID(),
      ticketId,
      userId,
    }));

    await db
      .insert(ticketAssignmentTable)
      .values(values)
      .onConflictDoNothing();

    invalidate(technician.companyId, "ticketChanged");
    refresh();

    return { success: true };
  });
