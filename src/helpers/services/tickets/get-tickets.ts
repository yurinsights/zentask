import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getServerUser } from "../../server/user/get-server-user";
import { unstable_cache } from "next/cache";
import { mapTicketsToRows } from "./tickets-mapper";

export const listTickets = async (companyId: string, userId?: string) => {
  return db.query.ticketTable.findMany({
    where: and(
      eq(ticketTable.companyId, companyId),
      userId ? eq(ticketTable.createdById, userId) : undefined,
    ),
    with: {
      sector: true,
      createdBy: true,
      assignments: {
        with: {
          user: true,
        },
      },
    },
  });
};

export const getTickets = async () => {
  const user = await getServerUser();
  return listTickets(user.companyId, user.id);
};

export const getTicketsForTable = async (
  companyId: string,
  userId?: string,
) => {
  return unstable_cache(
    async () => {
      const tickets = await listTickets(companyId, userId);
      return mapTicketsToRows(tickets);
    },
    ["tickets", companyId, userId ?? "all"],
    {
      tags: [
        `tickets:${companyId}`,
        userId ? `itickets:${companyId}:${userId}` : `tickets:${companyId}:all`,
      ],
    },
  )();
};
