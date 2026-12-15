import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CustomBarChart } from "@/components/charts/bar-chart";
import { CustomLineChart } from "@/components/charts/line-chart";
import { CustomPieChart } from "@/components/charts/pie-chart";
import { ReportsData } from "@/modules/reports/types/reports-types";

const STATUS_ORDER: Record<string, number> = {
  OPEN: 0,
  IN_PROGRESS: 1,
  DONE: 2,
};

const PRIORITY_ORDER: Record<string, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

const STATUS_COLOR_MAP: Record<string, string> = {
  OPEN: "var(--warning)",
  IN_PROGRESS: "var(--primary)",
  DONE: "var(--success)",
};

const PRIORITY_COLOR_MAP: Record<string, string> = {
  high: "var(--destructive)",
  medium: "var(--warning)",
  low: "var(--chart-5)",
};

function formatPctDelta(delta: number | null) {
  if (delta === null) return "Sem base anterior";
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta}% vs período anterior`;
}

function formatHoursDelta(delta: number | null) {
  if (delta === null) return "Sem base anterior";
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta}h vs período anterior`;
}

export default function OverviewSection({ data }: { data: ReportsData }) {
  const { summary } = data;

  const statusChartData = [...data.statuses]
    .sort(
      (a, b) =>
        (STATUS_ORDER[a.status] ?? 99) - (STATUS_ORDER[b.status] ?? 99),
    )
    .map((item) => ({
      name: item.status,
      value: item.count,
    }));

  const priorityChartData = [...data.priorities]
    .sort(
      (a, b) =>
        (PRIORITY_ORDER[a.priority] ?? 99) -
        (PRIORITY_ORDER[b.priority] ?? 99),
    )
    .map((item) => ({
      name: item.priority,
      value: item.count,
    }));

  const sectorChartData = data.sectors.map((item) => ({
    name: item.sector,
    abertos: item.open,
    emAndamento: item.inProgress,
    concluídos: item.done,
  }));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-linear-148 from-primary/6 via-card via-52% to-card hover:border-primary/35 dark:from-primary/10">
          <CardHeader className="pb-2">
            <CardDescription>Chamados criados</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {summary.totalCreated}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {formatPctDelta(summary.deltas.totalCreatedPct)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-linear-148 from-success/6 via-card via-52% to-card hover:border-success/35 dark:from-success/10">
          <CardHeader className="pb-2">
            <CardDescription>Chamados Resolvidos</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {summary.totalResolved}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {formatPctDelta(summary.deltas.totalResolvedPct)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-linear-148 from-muted-foreground/6 via-card via-52% to-card hover:border-border dark:from-muted-foreground/10">
          <CardHeader className="pb-2">
            <CardDescription>Tempo Médio (Mediana P50)</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {summary.avgResolutionHours}h{" "}
              <span className="font-sans text-xs font-normal text-muted-foreground">
                (P50: {summary.p50ResolutionHours}h)
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {formatHoursDelta(summary.deltas.avgResolutionHoursDiff)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-linear-148 from-warning/6 via-card via-52% to-card hover:border-warning/35 dark:from-warning/10">
          <CardHeader className="pb-2">
            <CardDescription>SLA P90 (90% resolvidos em)</CardDescription>
            <CardTitle className="font-mono text-2xl tabular-nums">
              {summary.p90ResolutionHours}h
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {formatHoursDelta(summary.deltas.p90ResolutionHoursDiff)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="gap-0 py-0 lg:col-span-6">
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 border-b border-border/60 px-5 py-4">
            <div className="space-y-0.5">
              <CardTitle className="text-[17px] tracking-[-0.03em]">
                Evolução: Criados vs Resolvidos
              </CardTitle>
              <CardDescription>
                Período de {data.range.from} até {data.range.to}
              </CardDescription>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Criados
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-success" />
                Resolvidos
              </span>
            </div>
          </CardHeader>
          <CardContent className="px-5 pt-4 pb-5">
            <CustomLineChart
              className="h-44 w-full"
              data={data.timeline.map((item) => ({
                ...item,
                name: item.date,
              }))}
              dataKeys={[
                { key: "created", label: "Criados", color: "var(--primary)" },
                {
                  key: "resolved",
                  label: "Resolvidos",
                  color: "var(--success)",
                },
              ]}
            />
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 lg:col-span-6">
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 border-b border-border/60 px-5 py-4">
            <div className="space-y-0.5">
              <CardTitle className="text-[17px] tracking-[-0.03em]">
                Chamados por Setor
              </CardTitle>
              <CardDescription>
                Status atual dos chamados criados no período
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-warning" />
                Abertos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Em andamento
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-success" />
                Concluídos
              </span>
            </div>
          </CardHeader>
          <CardContent className="px-5 pt-4 pb-5">
            <CustomBarChart
              className="h-44 w-full"
              data={sectorChartData}
              dataKeys={[
                { key: "abertos", label: "Abertos", color: "var(--warning)" },
                {
                  key: "emAndamento",
                  label: "Em andamento",
                  color: "var(--primary)",
                },
                {
                  key: "concluídos",
                  label: "Concluídos",
                  color: "var(--success)",
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="gap-0 py-0 lg:col-span-6">
          <CardHeader className="gap-0.5 border-b border-border/60 px-5 py-4">
            <CardTitle className="text-[17px] tracking-[-0.03em]">
              Status atual dos criados no período
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pt-4 pb-5">
            <CustomPieChart
              className="h-40 w-full"
              data={statusChartData}
              colorMap={STATUS_COLOR_MAP}
              dataKeys={[{ key: "value", label: "Tickets" }]}
            />
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 lg:col-span-6">
          <CardHeader className="gap-0.5 border-b border-border/60 px-5 py-4">
            <CardTitle className="text-[17px] tracking-[-0.03em]">
              Prioridade dos criados no período
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pt-4 pb-5">
            <CustomPieChart
              className="h-40 w-full"
              data={priorityChartData}
              colorMap={PRIORITY_COLOR_MAP}
              dataKeys={[{ key: "value", label: "Tickets" }]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
