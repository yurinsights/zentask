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
import { ReportsData } from "@/helpers/services/reports/reports-types";

const STATUS_LABELS: Record<string, string> = {
  OPEN: "Abertos",
  IN_PROGRESS: "Em andamento",
  DONE: "Concluídos",
};

const PRIORITY_LABELS: Record<string, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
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

  const statusChartData = data.statuses.map((item) => ({
    name: STATUS_LABELS[item.status] ?? item.status,
    value: item.count,
  }));

  const priorityChartData = data.priorities.map((item) => ({
    name: PRIORITY_LABELS[item.priority] ?? item.priority,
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
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total de Chamados</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {summary.totalCreated}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {formatPctDelta(summary.deltas.totalCreatedPct)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Chamados Resolvidos</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {summary.totalResolved}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {formatPctDelta(summary.deltas.totalResolvedPct)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tempo Médio (Mediana P50)</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {summary.avgResolutionHours}h{" "}
              <span className="text-sm font-normal text-muted-foreground">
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

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>SLA P90 (90% resolvidos em)</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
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

      <Card>
        <CardHeader>
          <CardTitle>Evolução: Criados vs Resolvidos</CardTitle>
          <CardDescription>
            Período de {data.range.from} até {data.range.to}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CustomLineChart
            data={data.timeline.map((item) => ({
              ...item,
              name: item.date,
            }))}
            dataKeys={[
              { key: "created", label: "Criados" },
              { key: "resolved", label: "Resolvidos" },
            ]}
          />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Chamados por Setor</CardTitle>
            <CardDescription>
              Distribuição real por etapa do fluxo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CustomBarChart
              data={sectorChartData}
              dataKeys={[
                { key: "abertos", label: "Abertos" },
                { key: "emAndamento", label: "Em Andamento" },
                { key: "concluídos", label: "Concluídos" },
              ]}
            />
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <CustomPieChart
                data={statusChartData}
                dataKeys={[{ key: "value", label: "Tickets" }]}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Prioridade</CardTitle>
            </CardHeader>
            <CardContent>
              <CustomPieChart
                data={priorityChartData}
                dataKeys={[{ key: "value", label: "Tickets" }]}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
