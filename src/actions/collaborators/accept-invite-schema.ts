import z from "zod";

export const acceptInviteSchema = z.object({
  token: z.string(),
  name: z.string().min(2),
});