"use server";

import { db } from "@/db";
import { ticketAssignmentTable, userTable } from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { actionClient } from "@/lib/action-client";
import { cacheTags } from "@/lib/cache-tags";
import { can } from "@/lib/can";
import { and, eq, inArray } from "drizzle-orm";
import { revalidateTag, refresh } from "next/cache";
import z from "zod";

const inputSchema = z.object({
  ticketId: z.string(),
  userIds: z.array(z.string()).min(1),
});

export const assignTicket = actionClient
  .inputSchema(inputSchema)
  .action(async ({ parsedInput: { ticketId, userIds } }) => {
    const technician = await getServerUser();

    if (!technician) {
      throw new Error("Unauthorized");
    }

    if (!technician.companyId) {
      throw new Error("Usuário sem empresa definida");
    }

    const hasPermission = await can(technician.id, "ticket:assign", {
      companyId: technician.companyId,
    });

    if (!hasPermission) {
      throw new Error("Unauthorized");
    }

    const ticket = await db.query.ticketTable.findFirst({
      where: (t, { and, eq }) =>
        and(eq(t.id, ticketId), eq(t.companyId, technician.companyId)),
      columns: {
        id: true,
        createdById: true,
      },
    });

    if (!ticket) {
      throw new Error("Chamado não encontrado");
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
      throw new Error(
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

    revalidateTag(`ticket:${ticketId}`, "max");
    revalidateTag(cacheTags.tickets(technician.companyId), "max");
    revalidateTag(
      cacheTags.userTickets(technician.companyId, technician.id),
      "max",
    );
    revalidateTag(
      cacheTags.userTickets(technician.companyId, ticket.createdById),
      "max",
    );
    revalidateTag(cacheTags.dashboard(technician.companyId), "max");
    revalidateTag(cacheTags.sectors(technician.companyId), "max");
    revalidateTag(cacheTags.collaborators(technician.companyId), "max");
    refresh();
    
    return { success: true };
  });
