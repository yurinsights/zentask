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

  const completionRate =
    data.totalTickets > 0
      ? Math.round((data.completedTickets / data.totalTickets) * 100)
      : 0;

  const openShare =
    data.totalTickets > 0
      ? Math.round((data.openTickets / data.totalTickets) * 100)
      : 0;

  const formattedAvgTime =
    data.avgResolutionTime > 0 ? `${data.avgResolutionTime}h` : "—";

  return (
    <div className="space-y-7">
      {/* Operational Summary Zone (tightly coupled KPIs + Quick Actions) */}
      <div className="space-y-3">
        <section
          aria-label="Métricas principais"
          className="overflow-hidden rounded-xl border border-border/60 bg-card"
        >
          <div className="grid grid-cols-1 divide-y divide-border/60 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="flex flex-col gap-1 px-5 py-4 sm:border-b sm:border-r sm:border-border/60 lg:border-b-0 lg:border-r-0">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Total de chamados</span>
                <Ticket className="h-3.5 w-3.5 text-muted-foreground/70" />
              </div>
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {data.totalTickets}
              </span>
              <p className="text-xs text-muted-foreground">
                Registros acumulados no workspace
              </p>
            </div>

            <div className="flex flex-col gap-1 px-5 py-4 sm:border-b sm:border-border/60 lg:border-b-0">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Em aberto
                </span>
                <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                  {openShare}%
                </span>
              </div>
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {data.openTickets}
              </span>
              <p className="text-xs text-muted-foreground">
                Aguardando triagem ou atendimento
              </p>
            </div>

            <div className="flex flex-col gap-1 px-5 py-4 sm:border-r sm:border-border/60 lg:border-r-0">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Concluídos
                </span>
                <Badge
                  variant="secondary"
                  className="h-5 rounded-md bg-emerald-500/10 px-1.5 text-[11px] font-medium tabular-nums text-emerald-600 dark:text-emerald-400"
                >
                  {completionRate}%
                </Badge>
              </div>
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {data.completedTickets}
              </span>
              <p className="text-xs text-muted-foreground">
                Taxa geral de resolução
              </p>
            </div>

            <div className="flex flex-col gap-1 px-5 py-4">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Tempo médio</span>
                <Clock className="h-3.5 w-3.5 text-muted-foreground/70" />
              </div>
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {formattedAvgTime}
              </span>
              <p className="text-xs text-muted-foreground">
                Média até o encerramento
              </p>
            </div>
          </div>
        </section>

        <section aria-label="Atalhos rápidos">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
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
        </section>
      </div>

      {/* Asymmetric Analytics Bento Grid */}
      <section
        aria-label="Análises e gráficos"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        {/* Timeline — Hero Analytical Surface */}
        <Card className="gap-0 border-border/60 py-0 shadow-none lg:col-span-8">
          <CardHeader className="flex flex-row items-start justify-between gap-4 px-5 pt-4 pb-3">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-semibold tracking-tight">
                Evolução de chamados
              </CardTitle>
              <CardDescription className="text-xs">
                Comparativo entre chamados criados e resolvidos
              </CardDescription>
            </div>
            <Badge
              variant="outline"
              className="rounded-md border-border/70 text-[11px] font-normal text-muted-foreground"
            >
              {filter === "monthly" ? "Mês atual" : "Visão anual"}
            </Badge>
          </CardHeader>
          <CardContent className="px-5 pt-1 pb-5">
            {timelineChartData.length > 0 ? (
              <CustomLineChart
                data={timelineChartData}
                dataKeys={[
                  { key: "criados", label: "Criados" },
                  { key: "resolvidos", label: "Resolvidos" },
                ]}
              />
            ) : (
              <div className="flex h-60 items-center justify-center rounded-lg border border-dashed border-border/60 text-sm text-muted-foreground">
                Sem movimentação registrada no período selecionado.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card className="gap-0 border-border/60 py-0 shadow-none lg:col-span-4">
          <CardHeader className="gap-0.5 px-5 pt-4 pb-3">
            <CardTitle className="text-sm font-semibold tracking-tight">
              Status dos chamados
            </CardTitle>
            <CardDescription className="text-xs">
              Distribuição atual na fila
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-1 pb-5">
            {statusChartData.length > 0 ? (
              <CustomPieChart
                data={statusChartData}
                dataKeys={[{ key: "value", label: "Chamados" }]}
              />
            ) : (
              <div className="flex h-60 items-center justify-center rounded-lg border border-dashed border-border/60 text-sm text-muted-foreground">
                Nenhum chamado cadastrado ainda.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sector Workload */}
        <Card className="gap-0 border-border/60 py-0 shadow-none lg:col-span-7">
          <CardHeader className="gap-0.5 px-5 pt-4 pb-3">
            <CardTitle className="text-sm font-semibold tracking-tight">
              Chamados por setor
            </CardTitle>
            <CardDescription className="text-xs">
              Volume distribuído entre abertos, em andamento e concluídos
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-1 pb-5">
            {sectorChartData.length > 0 ? (
              <CustomBarChart
                data={sectorChartData}
                dataKeys={[
                  { key: "abertos", label: "Abertos" },
                  { key: "emAndamento", label: "Em andamento" },
                  { key: "concluidos", label: "Concluídos" },
                ]}
              />
            ) : (
              <div className="flex h-60 items-center justify-center rounded-lg border border-dashed border-border/60 text-sm text-muted-foreground">
                Sem dados por setor disponíveis.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Priority Breakdown */}
        <Card className="gap-0 border-border/60 py-0 shadow-none lg:col-span-5">
          <CardHeader className="gap-0.5 px-5 pt-4 pb-3">
            <CardTitle className="text-sm font-semibold tracking-tight">
              Prioridades
            </CardTitle>
            <CardDescription className="text-xs">
              Classificação por nível de urgência
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-1 pb-5">
            {priorityChartData.length > 0 ? (
              <CustomPieChart
                data={priorityChartData}
                dataKeys={[{ key: "value", label: "Chamados" }]}
              />
            ) : (
              <div className="flex h-60 items-center justify-center rounded-lg border border-dashed border-border/60 text-sm text-muted-foreground">
                Nenhuma prioridade registrada ainda.
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
