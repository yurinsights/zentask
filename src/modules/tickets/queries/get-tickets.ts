import { db } from "@/db";
import { ticketTable } from "@/db/schema";
import { TicketRow } from "../types/ticket-row";
import { ticketOwnerFilter } from "@/modules/auth/rules/access";
import { requirePermission } from "@/modules/auth/guards/require-permission";
import { cacheTags } from "@/server/cache";
import { and, count, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

const PAGE_SIZE = 10;

const listTickets = async (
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

export async function getTicketsForTable(companyId: string, page = 1, userId?: string) {
  const user = await requirePermission("ticket:view");
  if (user.companyId !== companyId) throw new Error("Empresa inválida");
  const ownerId = ticketOwnerFilter(user, userId);
  return getCachedTickets(user.companyId, page, ownerId);
}

async function getCachedTickets(companyId: string, page: number, userId?: string) {
  "use cache";
  cacheTag(cacheTags.tickets(companyId));
  if (userId) {
    cacheTag(cacheTags.userTickets(companyId, userId));
  }
  cacheLife("minutes");

  return listTickets(companyId, userId, page);
}
