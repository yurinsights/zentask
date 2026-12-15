import { pageWindow } from "@/utils/parse-page";
import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { mapTicketsToRows } from "../mappers/tickets-mapper";
import { ticketOwnerFilter } from "@/modules/auth/rules/access";
import { requirePermission } from "@/modules/auth/guards/require-permission";
import { cacheTags } from "@/server/cache";
import { and, count, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

const listTickets = async (companyId: string, userId?: string, page = 1) => {
  const where = and(
    eq(ticketTable.companyId, companyId),
    userId ? eq(ticketTable.createdById, userId) : undefined,
  );

  const { rows, pagination } = await db.transaction(
    async (tx) => {
      const [{ total }] = await tx
        .select({ total: count() })
        .from(ticketTable)
        .where(where);
      const { offset, ...pagination } = pageWindow(page, total);
      const rows = await tx.query.ticketTable.findMany({
        where,
        orderBy: (ticket, { desc }) => [
          desc(ticket.createdAt),
          desc(ticket.id),
        ],
        limit: pagination.pageSize,
        offset,
        with: {
          sector: {
            columns: { name: true },
          },
          createdBy: {
            columns: { name: true },
          },
          assignments: {
            with: {
              user: {
                columns: { id: true, name: true },
              },
            },
          },
        },
      });
      return { rows, pagination };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );

  return {
    rows: mapTicketsToRows(rows),
    ...pagination,
  };
};

export async function getTicketsForTable(
  companyId: string,
  page = 1,
  userId?: string,
) {
  const user = await requirePermission("ticket:view");
  if (user.companyId !== companyId) throw new Error("Empresa inválida");
  const ownerId = ticketOwnerFilter(user, userId);
  return getCachedTickets(user.companyId, page, ownerId);
}

async function getCachedTickets(
  companyId: string,
  page: number,
  userId?: string,
) {
  "use cache";
  cacheTag(cacheTags.tickets(companyId));
  if (userId) {
    cacheTag(cacheTags.userTickets(companyId, userId));
  }
  cacheLife("minutes");

  return listTickets(companyId, userId, page);
}
