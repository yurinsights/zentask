import { TicketsCard } from "./ticket-card";
import { loadBoardColumn } from "@/modules/tickets/actions/load-board-column";

export default async function TicketsBoardContent() {
  const statuses = ["OPEN", "IN_PROGRESS", "DONE"] as const;
  const columns = await Promise.all(statuses.map(status => loadBoardColumn(status)));
  const [openCount, inProgressCount, doneCount] = columns.map(column => column.total);
  const totalCount = openCount + inProgressCount + doneCount;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-border/85 bg-card px-4 py-3 shadow-[0_2px_3px_color-mix(in_oklab,var(--foreground)_3%,transparent),0_8px_20px_-12px_color-mix(in_oklab,var(--foreground)_8%,transparent)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">
            <span className="font-mono tabular-nums">{totalCount}</span>{" "}
            {totalCount === 1 ? "chamado no painel" : "chamados no painel"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-warning" />
            Abertos:{" "}
            <strong className="font-mono font-semibold tabular-nums text-foreground">
              {openCount}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary" />
            Em andamento:{" "}
            <strong className="font-mono font-semibold tabular-nums text-foreground">
              {inProgressCount}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-success" />
            Finalizados:{" "}
            <strong className="font-mono font-semibold tabular-nums text-foreground">
              {doneCount}
            </strong>
          </span>
        </div>

        <div
          className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted sm:w-44"
          aria-hidden="true"
        >
          {columns.map(({ total }, index) => total > 0 && (
            <div key={statuses[index]} className={["bg-warning", "bg-primary", "bg-success"][index]}
              style={{ flex: total, minWidth: 1 }} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-start">
        {statuses.map((status, index) => (
          <TicketsCard
            key={`${status}-${columns[index].total}-${columns[index].tickets[0]?.id}`}
            status={status}
            column={columns[index]}
          />
        ))}
      </div>
    </div>
  );
}
