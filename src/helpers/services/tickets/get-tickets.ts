import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { mapTicketsToRows } from "./tickets-mapper";
import { requireServerUser } from "@/helpers/server/user/require-server-user";

export const listTickets = async (companyId: string, userId?: string) => {
  return db.query.ticketTable.findMany({
    where: and(
      eq(ticketTable.companyId, companyId),
      userId ? eq(ticketTable.createdById, userId) : undefined,
    ),
    with: {
      sector: {
        columns: {
          id: true,
          name: true,
        },
      },
      createdBy: {
        columns: {
          id: true,
          name: true,
        },
      },
      assignments: {
        with: {
          user: {
            columns: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
      },
    },
  });
};

export const getTickets = async () => {
  const user = await requireServerUser();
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
    [`tickets:${companyId}${userId ? `:user:${userId}` : ""}`],
    {
      tags: [
        `tickets:${companyId}`,
        ...(userId ? [`tickets:${companyId}:user:${userId}`] : []),
      ],
    },
  )();
};

