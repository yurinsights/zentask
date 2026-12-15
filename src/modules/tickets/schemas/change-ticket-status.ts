import { z } from "zod";

export const inputSchema = z.object({
  ticketId: z.string(),
  version: z.number().int().positive(),
  newStatus: z.enum(["OPEN", "IN_PROGRESS", "DONE"]),
});
