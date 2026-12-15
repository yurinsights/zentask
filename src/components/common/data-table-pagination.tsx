"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

type Props = {
  currentPage: number;
  pageCount: number;
  total: number;
  pageSize: number;
};

export function DataTablePagination({
  currentPage,
  pageCount,
  total,
  pageSize,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const goTo = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`${pathname}?${params.toString()}`);
  };

  const from = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, total);

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">
        Mostrando{" "}
        <span className="font-mono font-medium tabular-nums text-foreground">
          {from}–{to}
        </span>{" "}
        de{" "}
        <span className="font-mono font-medium tabular-nums text-foreground">
          {total}
        </span>{" "}
        {total === 1 ? "resultado" : "resultados"}
      </p>

      <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-border/80 bg-card/90 p-1">
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-7 w-7 rounded-lg"
          onClick={() => goTo(1)}
          disabled={currentPage <= 1}
          aria-label="Primeira página"
        >
          <ChevronsLeft className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-7 w-7 rounded-lg"
          onClick={() => goTo(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>

        <span className="rounded-lg bg-muted/60 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-foreground">
          {currentPage} / {Math.max(1, pageCount)}
        </span>

        <Button
          variant="ghost"
          size="icon-sm"
          className="h-7 w-7 rounded-lg"
          onClick={() => goTo(currentPage + 1)}
          disabled={currentPage >= pageCount}
          aria-label="Próxima página"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-7 w-7 rounded-lg"
          onClick={() => goTo(pageCount)}
          disabled={currentPage >= pageCount}
          aria-label="Última página"
        >
          <ChevronsRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
