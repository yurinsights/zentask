import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { TicketRow } from "@/features/types/ticket-row";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { cacheTags } from "@/lib/cache-tags";
import { and, count, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

const PAGE_SIZE = 10;

export const listTickets = async (
  companyId: string,
  userId?: string,
  page = 1,
) => {
  const safePage = Math.max(1, Math.floor(page));
  const offset = (safePage - 1) * PAGE_SIZE;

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
    }),
    db.select({ total: count() }).from(ticketTable).where(where),
  ]);

  const mappedRows: TicketRow[] = rows.map((t) => {
    const assigned = t.assignments[0] ?? null;

    return {
      id: t.id,
      title: t.title,
      description: t.description,
      ticketNumber: t.ticketNumber,
      status: t.status,
      priority: t.priority,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt
        ? t.updatedAt.toISOString()
        : t.createdAt.toISOString(),
      finishedAt: t.finishedAt ? t.finishedAt.toISOString() : null,
      companyId: t.companyId,
      sector: t.sector?.name ?? "-",
      sectorId: t.sectorId,
      createdBy: t.createdBy.name,
      assignedTo: assigned?.user.name ?? null,
      assignedToId: assigned?.user.id ?? null,
    };
  });

  return {
    rows: mappedRows,
    total: Number(total),
    page: safePage,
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
    async () => listTickets(companyId, userId, page),
    [`tickets:${companyId}${userId ? `:user:${userId}` : ""}:page:${page}`],
    {
      tags: [
        cacheTags.tickets(companyId),
        ...(userId ? [cacheTags.userTickets(companyId, userId)] : []),
      ],
    },
  )();
};
