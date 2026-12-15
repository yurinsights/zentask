"use server";

import { refresh } from "next/cache";
import { db } from "@/db";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { mutateTicket } from "../mutations";
import { inputSchema } from "../schemas/change-ticket-status";

export const changeTicketStatus = permissionActionClient("ticket:close")
  .inputSchema(inputSchema)
  .action(async ({ ctx: { user }, parsedInput }) => {
    await mutateTicket(db, user, parsedInput);
    invalidate(user.companyId, "ticketChanged");
    refresh();
    return { success: true };
  });
