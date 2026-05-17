import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { and, eq, count } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { mapTicketsToRows } from "./tickets-mapper";
import { requireServerUser } from "@/helpers/server/user/require-server-user";

const PAGE_SIZE = 10;

export const listTickets = async (
  companyId: string,
  userId?: string,
  page = 1,
) => {
  const offset = (page - 1) * PAGE_SIZE;

  const where = and(
    eq(ticketTable.companyId, companyId),
    userId ? eq(ticketTable.createdById, userId) : undefined,
  );

  const [rows, [{ total }]] = await Promise.all([
    db.query.ticketTable.findMany({
      where,
      orderBy: (ticket, { desc }) => [desc(ticket.createdAt)],
      limit: PAGE_SIZE,
      offset,
      with: {
        sector: true,
        createdBy: true,
        assignments: { with: { user: true } },
      },
    }),
    db.select({ total: count() }).from(ticketTable).where(where),
  ]);

  return {
    rows,
    total: Number(total),
    page,
    pageSize: PAGE_SIZE,
    pageCount: Math.ceil(Number(total) / PAGE_SIZE),
  };
};

export const getTickets = async () => {
  const user = await requireServerUser();
  return listTickets(user.companyId, user.id);
};

export const getTicketsForTable = async (
  companyId: string,
  page: number = 1,
  userId?: string,
) => {
  return unstable_cache(
    async () => {
      const result = await listTickets(companyId, userId, page);
      return { ...result, rows: mapTicketsToRows(result.rows) };
    },
    [`tickets:${companyId}${userId ? `:user:${userId}` : ""}:page:${page}`],
    {
      tags: [
        `tickets:${companyId}`,
        ...(userId ? [`tickets:${companyId}:user:${userId}`] : []),
      ],
    },
  )();
};
