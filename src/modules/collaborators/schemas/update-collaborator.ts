import { z } from "zod";

export const updateCollaboratorSchema = z.object({
  id: z.string(),
  name: z.string().min(2),
  roleId: z.string().min(1),
  jobRoleId: z.string().trim().min(1, "Selecione um cargo"),
  sectorId: z.string().optional(),
});

export type UpdateCollaboratorValues = z.infer<
  typeof updateCollaboratorSchema
>;