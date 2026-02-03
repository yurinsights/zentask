import { db } from "@/db";
import { requireServerUser } from "../server/user/require-server-user";

export async function listTechnicians(companyId: string) {
  const technicianRole = await db.query.roleTable.findFirst({
    where: (role, { eq }) => eq(role.name, "technician"),
  });

  if (!technicianRole) return [];

  return db.query.userTable.findMany({
    where: (user, { eq, and }) =>
      and(eq(user.companyId, companyId), eq(user.roleId, technicianRole.id)),
    with: {
      role: {
        columns: {
          id: true,
          name: true,
        },
      },
    },
    columns: {
      id: true,
      name: true,
      roleId: true,
    },
    orderBy: (user, { asc }) => [asc(user.name)],
  });
}

export async function getTechnicians() {
  const user = await requireServerUser();

  return listTechnicians(user.companyId);
}
