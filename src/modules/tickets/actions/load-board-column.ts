"use server";

import { z } from "zod";
import { requirePermission } from "@/modules/auth/guards/require-permission";
import { getBoardColumn, type BoardCursor } from "../queries/get-board-tickets";
import { isTicketParticipant } from "../rules/participation";
import type { TicketStatus } from "../rules/status";

const request = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "DONE"]),
  cursor: z
    .object({
      id: z.string().min(1).max(128),
      time: z.string().regex(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d(?:\.\d{1,6})?$/),
    })
    .optional(),
});

export async function loadBoardColumn(
  status: TicketStatus,
  cursor?: BoardCursor,
) {
  const user = await requirePermission("ticket:kanban:view");
  const input = request.parse({ status, cursor });
  const result = await getBoardColumn(
    user.companyId,
    input.status,
    input.cursor,
  );
  return {
    ...result,
    tickets: result.tickets.map((ticket) => ({
      ...ticket,
      canChangeStatus:
        user.permissions.includes("ticket:close") &&
        isTicketParticipant(user, ticket),
    })),
  };
}
