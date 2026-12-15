import { z } from "zod";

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