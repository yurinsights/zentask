"use server";

import { db } from "@/db";
import { ticketAssignmentTable } from "@/db/schema";
import { getServerUser } from "@/helpers/server/user/get-server-user";
import { actionClient } from "@/lib/action-client";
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

    const ticket = await db.query.ticketTable.findFirst({
      where: (t, { eq }) => eq(t.id, ticketId),
    });

    if (!ticket) {
      throw new Error("Chamado não encontrado");
    }

    if (ticket.companyId !== technician.companyId) {
      throw new Error("Usuário não pertence à mesma empresa do chamado");
    }

    const values = userIds.map((userId) => ({
      id: crypto.randomUUID(),
      ticketId,
      userId,
    }));

    await db.insert(ticketAssignmentTable).values(values);

    revalidateTag(`tickets:${technician.companyId}`, 'max');
    revalidateTag(`tickets:${technician.companyId}:user:${technician.id}`, 'max');
    revalidateTag(`dashboard:${technician.companyId}`, 'max');
    revalidateTag(`sectors:${technician.companyId}`, 'max');
    refresh();
    
    return { success: true };
  });
