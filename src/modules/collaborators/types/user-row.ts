export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  roleId: string,
  sectorId: string;
  sector: string;
  jobRoleId: string;
  jobRole: string | null;
  emailVerified: boolean;
  isActive: boolean;
  ticketsCount: number;
  assignmentsCount: number;
};
