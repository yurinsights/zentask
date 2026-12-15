"use client";

import { useState, useTransition } from "react";
import { validateRange } from "@/modules/reports/filters";
import { reportCsv } from "@/modules/reports/report-csv";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ReportsData,
  ReportsFilterOptions,
  ReportsFilters,
} from "@/modules/reports/types/reports-types";
import { Download, RotateCcw } from "lucide-react";

type Props = {
  filters: ReportsFilters;
  filterOptions: ReportsFilterOptions;
  data: ReportsData;
};

export default function ReportsFiltersBar({
  filters,
  filterOptions,
  data,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [dates, setDates] = useState(data.range);
  const [pending, startTransition] = useTransition();
  const { error } = validateRange(dates.from, dates.to);

  function changeDate(field: "from" | "to", value: string) {
    const next = { ...dates, [field]: value };
    setDates(next);
    if (validateRange(next.from, next.to).range) {
      updateParam({ period: "custom", ...next });
    }
  }

  function updateParam(updates: Record<string, string | undefined>) {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  function handleReset() {
    startTransition(() => router.replace(pathname, { scroll: false }));
  }

  function handleExportCsv() {
    const csvContent = reportCsv(data);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `relatorio-zentask-${data.range.from}_${data.range.to}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const hasActiveFilters = Boolean(
    filters.period !== "30d" ||
      filters.sectorId ||
      filters.priority ||
      filters.technicianId,
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <Select
          value={filters.period}
          onValueChange={(value) =>
            updateParam({
              period: value,
              ...(value === "custom" ? data.range : { from: undefined, to: undefined }),
            })
          }
        >
          <SelectTrigger aria-label="Período" className="w-[160px]">
            <SelectValue placeholder="Período" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Últimos 7 dias</SelectItem>
            <SelectItem value="30d">Últimos 30 dias</SelectItem>
            <SelectItem value="90d">Últimos 90 dias</SelectItem>
            <SelectItem value="custom">Personalizado</SelectItem>
          </SelectContent>
        </Select>

        {filters.period === "custom" && (
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="date"
              value={dates.from}
              aria-invalid={Boolean(error)}
              onChange={(e) => changeDate("from", e.target.value)}
              className="w-[145px]"
              aria-label="Data inicial"
            />
            <span className="text-xs text-muted-foreground">até</span>
            <Input
              type="date"
              value={dates.to}
              aria-invalid={Boolean(error)}
              onChange={(e) => changeDate("to", e.target.value)}
              className="w-[145px]"
              aria-label="Data final"
            />
            {error && <p role="alert" className="w-full text-sm text-destructive">{error}</p>}
          </div>
        )}

        <Select
          value={filters.sectorId ?? "all"}
          onValueChange={(value) => updateParam({ sectorId: value })}
        >
          <SelectTrigger className="w-[170px]">
            <SelectValue placeholder="Todos os setores" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os setores</SelectItem>
            {filterOptions.sectors.map((sector) => (
              <SelectItem key={sector.id} value={sector.id}>
                {sector.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.priority ?? "all"}
          onValueChange={(value) => updateParam({ priority: value })}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Prioridade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas prioridades</SelectItem>
            <SelectItem value="low">Baixa</SelectItem>
            <SelectItem value="medium">Média</SelectItem>
            <SelectItem value="high">Alta</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.technicianId ?? "all"}
          onValueChange={(value) => updateParam({ technicianId: value })}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Todos os técnicos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os técnicos</SelectItem>
            {filterOptions.technicians.map((tech) => (
              <SelectItem key={tech.id} value={tech.id}>
                {tech.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Limpar
          </Button>
        )}
      </div>

      <Button variant="outline" size="sm" disabled={pending || Boolean(error) || dates.from !== data.range.from || dates.to !== data.range.to} onClick={handleExportCsv}>
        <Download className="mr-1.5 h-4 w-4" />
        Exportar CSV
      </Button>
    </div>
  );
}
