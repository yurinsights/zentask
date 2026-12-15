import { z } from "zod";

export const inputSchema = z.object({
  ticketId: z.string(),
  newStatus: z.enum(["OPEN", "IN_PROGRESS", "DONE"]),
});
