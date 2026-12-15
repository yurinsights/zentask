"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Inbox } from "lucide-react";
import { DataTablePagination } from "./data-table-pagination";
import { cn } from "@/lib/utils";

type DataTableProps<TData> = {
  data: TData[];
  columns: ColumnDef<TData>[];
  rightColumn?: boolean;
  currentPage: number;
  pageCount: number;
  total: number;
  pageSize: number;
};

export function DataTable<TData>({
  data,
  columns,
  rightColumn,
  currentPage,
  pageCount,
  total,
  pageSize,
}: DataTableProps<TData>) {
  // TanStack Table v8 mutates its instance. Read the row model on every render.
  "use no memo";

  // eslint-disable-next-line react-hooks/incompatible-library -- Table state stays local to this uncompiled component.
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount,
    state: {
      pagination: { pageIndex: currentPage - 1, pageSize },
    },
  });

  const rows = table.getRowModel().rows;

  return (
    <div className="overflow-hidden rounded-[20px] border border-border/85 bg-card shadow-[0_2px_3px_color-mix(in_oklab,var(--foreground)_3%,transparent),0_10px_24px_-12px_color-mix(in_oklab,var(--foreground)_9%,transparent)] dark:shadow-[inset_0_1px_0_color-mix(in_oklab,var(--foreground)_5%,transparent),0_10px_24px_-14px_color-mix(in_oklab,var(--background)_85%,transparent)]">
      <Table>
        <TableHeader className="bg-muted/40">
          {table.getHeaderGroups().map((group) => (
            <TableRow
              key={group.id}
              className="border-border/75 hover:bg-transparent"
            >
              {group.headers.map((header, index) => {
                const isLast = rightColumn && index === group.headers.length - 1;
                return (
                  <TableHead
                    key={header.id}
                    className={cn(isLast && "text-right")}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody>
          {rows.length > 0 ? (
            rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell, index) => {
                  const isLast =
                    rightColumn && index === row.getVisibleCells().length - 1;
                  return (
                    <TableCell
                      key={cell.id}
                      className={cn(isLast && "text-right")}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))
          ) : (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={columns.length}
                className="h-36 text-center"
              >
                <div className="inline-flex flex-col items-center gap-2 py-4">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl border border-border/80 bg-muted/50 text-muted-foreground">
                    <Inbox className="size-4" />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    Nenhum registro encontrado.
                  </span>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="border-t border-border/70 bg-muted/25 px-4 py-3">
        <DataTablePagination
          currentPage={currentPage}
          pageCount={pageCount}
          total={total}
          pageSize={pageSize}
        />
      </div>
    </div>
  );
}
