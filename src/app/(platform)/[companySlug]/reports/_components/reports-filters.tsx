"use client";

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
} from "@/helpers/services/reports/reports-types";
import { Download, RotateCcw } from "lucide-react";

type Props = {
  filters: ReportsFilters;
  filterOptions: ReportsFilterOptions;
  data: ReportsData;
};

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export default function ReportsFiltersBar({
  filters,
  filterOptions,
  data,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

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
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleReset() {
    router.replace(pathname, { scroll: false });
  }

  function handleExportCsv() {
    const rows: string[][] = [
      ["Relatório ZenTask", `${data.range.from} a ${data.range.to}`],
      [],
      ["Resumo Executivo"],
      [
        "Total Criados",
        "Abertos",
        "Em Andamento",
        "Resolvidos",
        "Tempo Médio (h)",
        "P50 (h)",
        "P90 (h)",
      ],
      [
        String(data.summary.totalCreated),
        String(data.summary.totalOpen),
        String(data.summary.totalInProgress),
        String(data.summary.totalResolved),
        String(data.summary.avgResolutionHours),
        String(data.summary.p50ResolutionHours),
        String(data.summary.p90ResolutionHours),
      ],
      [],
      ["Performance da Equipe"],
      [
        "Técnico",
        "Atribuídos",
        "Em Andamento",
        "Resolvidos",
        "Taxa de Resolução (%)",
        "Tempo Médio (h)",
      ],
      ...data.technicians.map((t) => [
        t.name,
        String(t.assigned),
        String(t.inProgress),
        String(t.resolved),
        String(t.resolutionRate),
        t.avgResolutionHours !== null ? String(t.avgResolutionHours) : "-",
      ]),
      [],
      ["Chamados por Setor"],
      ["Setor", "Abertos", "Em Andamento", "Concluídos"],
      ...data.sectors.map((s) => [
        s.sector,
        String(s.open),
        String(s.inProgress),
        String(s.done),
      ]),
    ];

    const csvContent =
      "\uFEFF" + rows.map((r) => r.map(escapeCsvCell).join(";")).join("\r\n");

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
      filters.from ||
      filters.to ||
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
              ...(value !== "custom" ? { from: undefined, to: undefined } : {}),
            })
          }
        >
          <SelectTrigger className="w-[160px]">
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
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={filters.from ?? data.range.from}
              onChange={(e) => updateParam({ from: e.target.value })}
              className="w-[145px]"
              aria-label="Data inicial"
            />
            <span className="text-xs text-muted-foreground">até</span>
            <Input
              type="date"
              value={filters.to ?? data.range.to}
              onChange={(e) => updateParam({ to: e.target.value })}
              className="w-[145px]"
              aria-label="Data final"
            />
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

      <Button variant="outline" size="sm" onClick={handleExportCsv}>
        <Download className="mr-1.5 h-4 w-4" />
        Exportar CSV
      </Button>
    </div>
  );
}
