export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  sector: string | null;
  jobRole: string | null;
  emailVerified: boolean;
  isActive: boolean;
  ticketsCount: number;
  assignmentsCount: number;
};
