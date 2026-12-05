export const cacheTags = {
  jobRoles: (companyId: string) => `jobRoles:${companyId}`,
  tickets: (companyId: string) => `tickets:${companyId}`,
  userTickets: (companyId: string, userId: string) =>
    `tickets:${companyId}:user:${userId}`,
  dashboard: (companyId: string) => `dashboard:${companyId}`,
  sectors: (companyId: string) => `sectors:${companyId}`,
  collaborators: (companyId: string) => `collaborators:${companyId}`,
} as const;
