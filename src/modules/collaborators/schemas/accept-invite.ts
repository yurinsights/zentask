import { z } from "zod";

export const acceptInviteSchema = z.object({
  token: z.uuid(),
  name: z.string().trim().min(2, "Nome obrigatório"),
  password: z.string().min(8, "Senha mínima de 8 caracteres").max(128),
});
