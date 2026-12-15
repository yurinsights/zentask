import { z } from "zod";

export const inputSchema = z.object({
  ticketId: z.string(),
  version: z.number().int().positive(),
  userIds: z.array(z.string()).min(1),
});
