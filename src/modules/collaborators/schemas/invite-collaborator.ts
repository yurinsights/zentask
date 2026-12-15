import { z } from "zod";

export const inviteCollaboratorSchema = z.object({
  replaceId: z.string().min(1).optional(),
  name: z.string().min(2, "Nome inválido"),
  email: z.email("Email inválido"),
  sectorId: z.string().optional(),
  jobRoleId: z.string().min(1, "Selecione um cargo"),
  roleId: z.string().min(1, "Selecione uma função"),
});

export type InviteCollaboratorValues = z.infer<typeof inviteCollaboratorSchema>;
