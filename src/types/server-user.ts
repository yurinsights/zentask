import type { PermissionKey } from "@/types/permissions";

export type ServerUser = {
  id: string;
  name: string;
  email: string;
  image: string;
  companyId: string;
  roleId: string;
  sectorId: string | null;
  jobRoleId: string,
  permissions: PermissionKey[];

  company: {
    id: string;
    name: string;
    slug: string;
    imageUrl?: string | null;
  };

  sector: {
    id: string;
    name: string;
  } | null;
};