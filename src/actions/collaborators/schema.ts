import { z } from "zod";

export const inviteCollaboratorSchema = z.object({
  name: z.string().min(2, "Nome inválido"),
  email: z.email("Email inválido"),
  sectorId: z.string().min(1, "Selecione um setor"),
  jobRoleId: z.string().min(1, "Selecione um cargo"),
  companyId: z.string().min(1),
  roleId: z.string().min(1, "Selecione uma função"),
});

export type InviteCollaboratorValues = z.infer<typeof inviteCollaboratorSchema>;

export const updateCollaboratorSchema = z.object({
  id: z.string(),
  name: z.string().min(2),
  roleId: z.string(),
  jobRoleId: z.string().optional(),
  sectorId: z.string().optional(),
});

export type UpdateCollaboratorValues = z.infer<
  typeof updateCollaboratorSchema
>;