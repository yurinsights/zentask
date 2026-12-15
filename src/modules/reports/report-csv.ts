import type { ReportsData } from "./types/reports-types";

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export function reportCsv(data: ReportsData) {
  const rows: string[][] = [
    ["Relatório ZenTask", `${data.range.from} a ${data.range.to}`],
    [],
    ["Resumo Executivo"],
    [
      "Total Criados",
      "Criados ainda abertos",
      "Criados ainda em andamento",
      "Resolvidos no período",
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
      "Criados no período",
      "Criados ainda em andamento",
      "Resolvidos no período",
      "Dos criados, concluídos até agora (%)",
      "Tempo Médio (h)",
    ],
    ...data.technicians.map((t) => [
      t.name,
      String(t.assigned),
      String(t.inProgress),
      String(t.resolved),
      t.resolutionRate === null ? "-" : String(t.resolutionRate),
      t.avgResolutionHours !== null ? String(t.avgResolutionHours) : "-",
    ]),
    [],
    ["Criados no período por setor e status atual"],
    ["Setor", "Criados ainda abertos", "Criados ainda em andamento", "Concluídos"],
    ...data.sectors.map((s) => [
      s.sector,
      String(s.open),
      String(s.inProgress),
      String(s.done),
    ]),
  ];

  return "\uFEFF" + rows.map((r) => r.map(escapeCsvCell).join(";")).join("\r\n");
}
