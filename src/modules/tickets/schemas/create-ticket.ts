import { z } from "zod";

export const inputSchema = z.object({
  title: z.string().trim().min(5, "O título deve ter ao menos 5 caracteres"),
  description: z
    .string()
    .trim()
    .min(10, "A descrição deve ter ao menos 10 caracteres"),
  priority: z.enum(["low", "medium", "high"]),
  sectorId: z.string().uuid("Setor inválido"),
});
