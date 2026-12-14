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
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <p className="font-mono text-xs tabular-nums text-muted-foreground">
        {from}–{to} de {total} resultados
      </p>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          className="h-8 w-8 rounded-lg border-border/70 bg-background/70"
          onClick={() => goTo(1)}
          disabled={currentPage <= 1}
          aria-label="Primeira página"
        >
          <ChevronsLeft className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          className="h-8 w-8 rounded-lg border-border/70 bg-background/70"
          onClick={() => goTo(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>

        <span className="px-2.5 font-mono text-xs tabular-nums text-muted-foreground">
          {currentPage} / {Math.max(1, pageCount)}
        </span>

        <Button
          variant="outline"
          size="icon-sm"
          className="h-8 w-8 rounded-lg border-border/70 bg-background/70"
          onClick={() => goTo(currentPage + 1)}
          disabled={currentPage >= pageCount}
          aria-label="Próxima página"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          className="h-8 w-8 rounded-lg border-border/70 bg-background/70"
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
