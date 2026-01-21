import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getServerUser } from "../../server/user/get-server-user";
import { unstable_cache } from "next/cache";
import { mapTicketsToRows } from "./tickets-mapper";

export const listTickets = async (companyId: string) => {
  return db.query.ticketTable.findMany({
    where: eq(ticketTable.companyId, companyId),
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
  return listTickets(user.companyId);
};

export const getTicketsForTable = async (companyId: string) => {
  return unstable_cache(
    async () => {
      const tickets = await listTickets(companyId);
      return mapTicketsToRows(tickets);
    },
    ["tickets", companyId],
    {
      tags: [`tickets:${companyId}`],
      revalidate: 1,
    },
  )();
};
