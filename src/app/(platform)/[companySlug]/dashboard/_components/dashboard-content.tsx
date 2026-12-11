import { getCachedDashboardData } from "@/helpers/services/dashboard/get-dashboard-data";
import { CustomPieChart } from "@/components/charts/pie-chart";
import { CustomBarChart } from "@/components/charts/bar-chart";
import { CustomLineChart } from "@/components/charts/line-chart";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { months } from "@/utils/months";
import type { TimelineFilter } from "@/helpers/services/dashboard/dashboard-types";
import {
  Building2,
  CheckCircle2,
  CircleDashed,
  Clock,
  Kanban,
  Plus,
  Ticket,
  Users,
} from "lucide-react";
import { QuickActionCard } from "./quick-action-card";

export async function DashboardContent({
  companyId,
  companySlug,
  filter,
}: {
  companyId: string;
  companySlug: string;
  filter: TimelineFilter;
}) {
  const data = await getCachedDashboardData(companyId, filter);

  const statusChartData = data.ticketStatus.map((item) => ({
    name: item.status,
    value: item.count,
  }));

  const priorityChartData = data.ticketPriorities.map((item) => ({
    name: item.priority,
    value: item.count,
  }));

  const sectorChartData = data.sectorTickets.map((item) => ({
    name: item.sector,
    abertos: item.open,
    emAndamento: item.inProgress,
    concluidos: item.done,
  }));

  let timelineChartData: {
    name: string;
    criados: number;
    resolvidos: number;
  }[];

  if (filter === "monthly") {
    const now = new Date();
    const currentMonth = String(now.getMonth() + 1).padStart(2, "0");

    timelineChartData = data.timeline
      .filter((item) => {
        const [, month] = item.date.split("-");
        return month === currentMonth;
      })
      .map((item) => {
        const [, month, day] = item.date.split("-");
        return {
          name: `${day}/${month}`,
          criados: item.created,
          resolvidos: item.resolved,
        };
      });
  } else {
    const timelineMap = new Map(
      data.timeline.map((item) => {
        const parts = item.date.split("-");
        const monthIndex = Number(parts[1]) - 1;
        return [
          monthIndex,
          {
            criados: item.created,
            resolvidos: item.resolved,
          },
        ];
      }),
    );

    timelineChartData = months.map((month, index) => {
      const values = timelineMap.get(index);
      return {
        name: month,
        criados: values?.criados ?? 0,
        resolvidos: values?.resolvidos ?? 0,
      };
    });
  }

  const total = data.totalTickets;
  const inProgressTickets = Math.max(
    0,
    total - data.openTickets - data.completedTickets,
  );

  const completionRate =
    total > 0 ? Math.round((data.completedTickets / total) * 100) : 0;
  const inProgressShare =
    total > 0 ? Math.round((inProgressTickets / total) * 100) : 0;
  const openShare =
    total > 0 ? Math.round((data.openTickets / total) * 100) : 0;

  const formattedAvgTime =
    data.avgResolutionTime > 0 ? `${data.avgResolutionTime}h` : "—";

  return (
    <div className="space-y-4">
      {/* Row 1: Compact Asymmetric KPI Band */}
      <section
        aria-label="Métricas principais"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-12"
      >
        <Card className="gap-2.5 rounded-2xl border-border/60 bg-card/90 p-4 sm:col-span-2 xl:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {completionRate}%
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                taxa de resolução ({data.completedTickets}/{total})
              </span>
            </div>
            <Badge
              variant="secondary"
              className="gap-1 rounded-md bg-success/10 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-success"
            >
              <CheckCircle2 className="h-3 w-3" />
              Operação
            </Badge>
          </div>

          <div
            className="flex h-2 w-full overflow-hidden rounded-full bg-muted"
            aria-label="Distribuição proporcional de status"
          >
            {completionRate > 0 && (
              <div
                className="h-full bg-success"
                style={{ width: `${completionRate}%` }}
              />
            )}
            {inProgressShare > 0 && (
              <div
                className="h-full bg-primary"
                style={{ width: `${inProgressShare}%` }}
              />
            )}
            {openShare > 0 && (
              <div
                className="h-full bg-warning"
                style={{ width: `${openShare}%` }}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3 w-3 text-success" />
              Concluídos:{" "}
              <strong className="font-mono font-medium tabular-nums text-foreground">
                {data.completedTickets}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3 w-3 text-primary" />
              Em curso:{" "}
              <strong className="font-mono font-medium tabular-nums text-foreground">
                {inProgressTickets}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CircleDashed className="h-3 w-3 text-warning" />
              Abertos:{" "}
              <strong className="font-mono font-medium tabular-nums text-foreground">
                {data.openTickets}
              </strong>
            </span>
          </div>
        </Card>

        <Card className="justify-between gap-1.5 rounded-2xl border-border/60 bg-card/90 p-4 xl:col-span-2">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Total</span>
            <Ticket className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {total}
            </p>
            <p className="text-[11px] text-muted-foreground">
              No workspace
            </p>
          </div>
        </Card>

        <Card className="justify-between gap-1.5 rounded-2xl border-border/60 bg-card/90 p-4 xl:col-span-2">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CircleDashed className="h-3.5 w-3.5 text-warning" />
              Em aberto
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              {openShare}%
            </span>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {data.openTickets}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Aguardando fila
            </p>
          </div>
        </Card>

        <Card className="justify-between gap-1.5 rounded-2xl border-border/60 bg-card/90 p-4 xl:col-span-2">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Tempo médio</span>
            <Clock className="h-3.5 w-3.5" />
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {formattedAvgTime}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Até encerrar
            </p>
          </div>
        </Card>
      </section>

      {/* Row 2: Primary Charts (Timeline + Sector Workload) */}
      <section
        aria-label="Evolução e carga por setor"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <Card className="gap-0 rounded-2xl border-border/60 bg-card/90 py-0 lg:col-span-6">
          <CardHeader className="flex flex-row items-start justify-between gap-4 px-5 pt-4 pb-2">
            <div className="space-y-0.5">
              <CardTitle className="font-display text-lg font-semibold tracking-tight">
                Evolução de chamados
              </CardTitle>
              <CardDescription className="text-xs">
                Solicitações criadas e resolvidas
              </CardDescription>
            </div>
            <Badge
              variant="outline"
              className="rounded-lg border-border/70 px-2 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground"
            >
              {filter === "monthly" ? "Mês atual" : "Visão anual"}
            </Badge>
          </CardHeader>
          <CardContent className="px-5 pt-1 pb-4">
            {timelineChartData.length > 0 ? (
              <CustomLineChart
                className="h-40 w-full"
                data={timelineChartData}
                dataKeys={[
                  { key: "criados", label: "Criados" },
                  { key: "resolvidos", label: "Resolvidos" },
                ]}
              />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border/60 text-sm text-muted-foreground">
                Sem movimentação registrada no período selecionado.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 rounded-2xl border-border/60 bg-card/90 py-0 lg:col-span-6">
          <CardHeader className="gap-0.5 px-5 pt-4 pb-2">
            <CardTitle className="font-display text-lg font-semibold tracking-tight">
              Chamados por setor
            </CardTitle>
            <CardDescription className="text-xs">
              Abertos, em andamento e concluídos
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-1 pb-4">
            {sectorChartData.length > 0 ? (
              <CustomBarChart
                className="h-40 w-full"
                data={sectorChartData}
                dataKeys={[
                  { key: "abertos", label: "Abertos" },
                  { key: "emAndamento", label: "Em andamento" },
                  { key: "concluidos", label: "Concluídos" },
                ]}
              />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border/60 text-sm text-muted-foreground">
                Sem dados por setor disponíveis.
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Row 3: Quick Actions + Status + Priorities */}
      <section
        aria-label="Atalhos, status e prioridades"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <Card className="gap-3 rounded-2xl border-border/60 bg-card/90 p-4 lg:col-span-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
              Acesso rápido
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Atalhos
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <QuickActionCard
              title="Novo chamado"
              description="Abrir solicitação"
              icon={Plus}
              href={`/${companySlug}/tickets/new`}
            />
            <QuickActionCard
              title="Painel Kanban"
              description="Acompanhar fluxo"
              icon={Kanban}
              href={`/${companySlug}/tickets/board`}
            />
            <QuickActionCard
              title="Setores"
              description="Estrutura interna"
              icon={Building2}
              href={`/${companySlug}/management/sectors`}
            />
            <QuickActionCard
              title="Colaboradores"
              description="Equipe e permissões"
              icon={Users}
              href={`/${companySlug}/management/collaborators`}
            />
          </div>
        </Card>

        <Card className="gap-0 rounded-2xl border-border/60 bg-card/90 py-0 lg:col-span-4">
          <CardHeader className="gap-0.5 px-5 pt-4 pb-2">
            <CardTitle className="font-display text-lg font-semibold tracking-tight">
              Status dos chamados
            </CardTitle>
            <CardDescription className="text-xs">
              Distribuição atual na fila
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-1 pb-4">
            {statusChartData.length > 0 ? (
              <CustomPieChart
                className="h-36 w-full"
                data={statusChartData}
                dataKeys={[{ key: "value", label: "Chamados" }]}
              />
            ) : (
              <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-border/60 text-sm text-muted-foreground">
                Nenhum chamado cadastrado.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 rounded-2xl border-border/60 bg-card/90 py-0 lg:col-span-4">
          <CardHeader className="gap-0.5 px-5 pt-4 pb-2">
            <CardTitle className="font-display text-lg font-semibold tracking-tight">
              Prioridades
            </CardTitle>
            <CardDescription className="text-xs">
              Classificação por urgência
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-1 pb-4">
            {priorityChartData.length > 0 ? (
              <CustomPieChart
                className="h-36 w-full"
                data={priorityChartData}
                dataKeys={[{ key: "value", label: "Chamados" }]}
              />
            ) : (
              <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-border/60 text-sm text-muted-foreground">
                Nenhuma prioridade registrada.
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
