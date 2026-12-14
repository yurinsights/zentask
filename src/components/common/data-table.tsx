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
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card/90">
      <Table>
        <TableHeader className="bg-muted/35">
          {table.getHeaderGroups().map((group) => (
            <TableRow
              key={group.id}
              className="border-border/60 hover:bg-transparent"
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
                      className={cn("h-10", isLast && "text-right")}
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
                className="h-28 text-center text-xs text-muted-foreground"
              >
                Nenhum registro encontrado.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="border-t border-border/50 bg-muted/20 px-4 py-2.5">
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
