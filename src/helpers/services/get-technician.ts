import { db } from "@/db";
import { requireServerUser } from "../server/user/require-server-user";

export async function listTechnicians(companyId: string) {
  const technicianRole = await db.query.roleTable.findFirst({
    where: (role, { eq }) => eq(role.name, "technician"),
  });

  if (!technicianRole) return [];

  const users = await db.query.userTable.findMany({
    where: (user, { eq, and }) =>
      and(eq(user.companyId, companyId), eq(user.roleId, technicianRole.id)),
    with: {
      jobRole: true,
    },
    columns: {
      id: true,
      name: true,
      roleId: true,
    },
    orderBy: (user, { asc }) => [asc(user.name)],
  });

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    jobrole: u.jobRole, 
  }));
}

export async function getTechnicians() {
  const user = await requireServerUser();

  return listTechnicians(user.companyId);
}
