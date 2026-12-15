"use server";

import { refresh } from "next/cache";
import { db } from "@/db";
import { permissionActionClient } from "@/server/action-clients";
import { invalidate } from "@/server/cache";
import { mutateTicket } from "../mutations";
import { inputSchema } from "../schemas/assign-ticket";

export const assignTicket = permissionActionClient("ticket:assign")
  .inputSchema(inputSchema)
  .action(async ({ ctx: { user }, parsedInput }) => {
    await mutateTicket(db, user, parsedInput);
    invalidate(user.companyId, "assignmentsChanged");
    refresh();
    return { success: true };
  });
