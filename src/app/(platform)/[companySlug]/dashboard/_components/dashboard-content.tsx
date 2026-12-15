import type { PermissionKey } from "@/types/permissions";
import { getCachedDashboardData } from "@/modules/dashboard/queries/get-dashboard-data";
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
import type { DashboardPeriod } from "@/modules/dashboard/queries/dashboard-timeline";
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

export async function DashboardContent({
  companyId,
  companySlug,
  permissions,
  period,
}: {
  companyId: string;
  companySlug: string;
  permissions: PermissionKey[];
  period: DashboardPeriod;
}) {
  const { filter } = period;
  const data = await getCachedDashboardData(companyId, period);

  const statusChartData = [...data.ticketStatus]
    .sort(
      (a, b) =>
        (STATUS_ORDER[a.status] ?? 99) - (STATUS_ORDER[b.status] ?? 99),
    )
    .map((item) => ({
      name: item.status,
      value: item.count,
    }));

  const priorityChartData = [...data.ticketPriorities]
    .sort(
      (a, b) =>
        (PRIORITY_ORDER[a.priority] ?? 99) -
        (PRIORITY_ORDER[b.priority] ?? 99),
    )
    .map((item) => ({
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
    timelineChartData = data.timeline.map((item) => {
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
    <div className="space-y-5">
      {/* Row 1: Asymmetric KPI Band with unified semantic accents */}
      <section
        aria-label="Métricas principais"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-12"
      >
        <Card className="group/kpi justify-between gap-3.5 bg-linear-148 from-success/6 via-card via-52% to-card p-5 hover:border-success/35 dark:from-success/10 sm:col-span-2 xl:col-span-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                {completionRate}%
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                taxa de resolução ({data.completedTickets}/{total})
              </span>
            </div>
            <Badge
              variant="secondary"
              className="gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-foreground"
            >
              <CheckCircle2 className="h-3 w-3 text-success" />
              Operação
            </Badge>
          </div>

          <div
            className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
            aria-label="Distribuição proporcional de status"
          >
            {completionRate > 0 && (
              <div
                className="h-full rounded-l-full bg-success"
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
                className="h-full rounded-r-full bg-warning"
                style={{ width: `${openShare}%` }}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-success" />
              Concluídos:{" "}
              <strong className="font-mono font-semibold tabular-nums text-foreground">
                {data.completedTickets}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Em andamento:{" "}
              <strong className="font-mono font-semibold tabular-nums text-foreground">
                {inProgressTickets}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-warning" />
              Abertos:{" "}
              <strong className="font-mono font-semibold tabular-nums text-foreground">
                {data.openTickets}
              </strong>
            </span>
          </div>
        </Card>

        <Card className="group/kpi justify-between gap-3 bg-linear-148 from-primary/6 via-card via-52% to-card p-5 hover:border-primary/35 dark:from-primary/10 xl:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-tight text-muted-foreground">
              Total
            </span>
            <span
              className="relative isolate inline-grid size-8.5 shrink-0 place-items-center text-primary before:absolute before:inset-0 before:-z-10 before:-translate-x-0.5 before:-translate-y-0.5 before:-rotate-11 before:rounded-[10px] before:bg-primary/15 before:transition-transform before:duration-200 before:content-[''] group-hover/kpi:before:-rotate-16 after:absolute after:inset-0 after:-z-10 after:rounded-[10px] after:border after:border-primary/25 after:bg-primary/10 after:content-['']"
              aria-hidden="true"
            >
              <Ticket className="h-4 w-4" />
            </span>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground 2xl:text-3xl">
              {total}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">No workspace</p>
          </div>
        </Card>

        <Card className="group/kpi justify-between gap-3 bg-linear-148 from-warning/6 via-card via-52% to-card p-5 hover:border-warning/35 dark:from-warning/10 xl:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold tracking-tight text-muted-foreground">
                Em aberto
              </span>
              <span className="rounded-full border border-warning/30 bg-warning/10 px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-foreground">
                {openShare}%
              </span>
            </div>
            <span
              className="relative isolate inline-grid size-8.5 shrink-0 place-items-center text-warning before:absolute before:inset-0 before:-z-10 before:-translate-x-0.5 before:-translate-y-0.5 before:-rotate-11 before:rounded-[10px] before:bg-warning/15 before:transition-transform before:duration-200 before:content-[''] group-hover/kpi:before:-rotate-16 after:absolute after:inset-0 after:-z-10 after:rounded-[10px] after:border after:border-warning/25 after:bg-warning/10 after:content-['']"
              aria-hidden="true"
            >
              <CircleDashed className="h-4 w-4" />
            </span>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground 2xl:text-3xl">
              {data.openTickets}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Aguardando fila
            </p>
          </div>
        </Card>

        <Card className="group/kpi justify-between gap-3 bg-linear-148 from-muted-foreground/6 via-card via-52% to-card p-5 hover:border-border dark:from-muted-foreground/10 xl:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-tight text-muted-foreground">
              Tempo médio
            </span>
            <span
              className="relative isolate inline-grid size-8.5 shrink-0 place-items-center text-muted-foreground before:absolute before:inset-0 before:-z-10 before:-translate-x-0.5 before:-translate-y-0.5 before:-rotate-11 before:rounded-[10px] before:bg-muted-foreground/15 before:transition-transform before:duration-200 before:content-[''] group-hover/kpi:before:-rotate-16 after:absolute after:inset-0 after:-z-10 after:rounded-[10px] after:border after:border-border after:bg-muted/70 after:content-['']"
              aria-hidden="true"
            >
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground 2xl:text-3xl">
              {formattedAvgTime}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">Até encerrar</p>
          </div>
        </Card>
      </section>

      {/* Row 2: Primary Charts (Timeline + Sector Workload) */}
      <section
        aria-label="Evolução e carga por setor"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <Card className="gap-0 py-0 lg:col-span-6">
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b border-border/60 px-5 py-4">
            <div className="space-y-0.5">
              <CardTitle className="font-display text-[17px] font-semibold tracking-[-0.03em]">
                Evolução de chamados
              </CardTitle>
              <CardDescription className="text-xs">
                Solicitações criadas e resolvidas
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-3">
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
              <Badge
                variant="outline"
                className="rounded-full border-border/80 bg-muted/40 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground"
              >
                {filter === "monthly" ? "Mês atual" : "Ano atual"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="px-5 pt-4 pb-5">
            {timelineChartData.length > 0 ? (
              <CustomLineChart
                className="h-44 w-full"
                data={timelineChartData}
                dataKeys={[
                  { key: "criados", label: "Criados", color: "var(--primary)" },
                  {
                    key: "resolvidos",
                    label: "Resolvidos",
                    color: "var(--success)",
                  },
                ]}
              />
            ) : (
              <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-border/70 bg-muted/20 text-sm text-muted-foreground">
                Sem movimentação registrada no período selecionado.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 lg:col-span-6">
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b border-border/60 px-5 py-4">
            <div className="space-y-0.5">
              <CardTitle className="font-display text-[17px] font-semibold tracking-[-0.03em]">
                Chamados por setor
              </CardTitle>
              <CardDescription className="text-xs">
                Distribuição de status por área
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
            {sectorChartData.length > 0 ? (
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
                    key: "concluidos",
                    label: "Concluídos",
                    color: "var(--success)",
                  },
                ]}
              />
            ) : (
              <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-border/70 bg-muted/20 text-sm text-muted-foreground">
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
        <Card className="gap-0 py-0 lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border/60 px-5 py-4">
            <div className="space-y-0.5">
              <CardTitle className="font-display text-[17px] font-semibold tracking-[-0.03em]">
                Acesso rápido
              </CardTitle>
              <CardDescription className="text-xs">
                Atalhos do espaço de trabalho
              </CardDescription>
            </div>
            <span className="rounded-full border border-border/70 bg-muted/40 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              Atalhos
            </span>
          </CardHeader>
          <CardContent className="px-4 py-4">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {permissions.includes("ticket:create") && (
                <QuickActionCard
                  title="Novo chamado"
                  description="Abrir solicitação"
                  icon={Plus}
                  href={`/${companySlug}/tickets/new`}
                />
              )}
              {permissions.includes("ticket:kanban:view") && (
                <QuickActionCard
                  title="Painel Kanban"
                  description="Acompanhar fluxo"
                  icon={Kanban}
                  href={`/${companySlug}/tickets/board`}
                />
              )}
              {permissions.includes("user:manage") && (
                <QuickActionCard
                  title="Setores"
                  description="Estrutura interna"
                  icon={Building2}
                  href={`/${companySlug}/management/sectors`}
                />
              )}
              {permissions.includes("user:manage") && (
                <QuickActionCard
                  title="Colaboradores"
                  description="Equipe e permissões"
                  icon={Users}
                  href={`/${companySlug}/management/collaborators`}
                />
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 lg:col-span-4">
          <CardHeader className="gap-0.5 border-b border-border/60 px-5 py-4">
            <CardTitle className="font-display text-[17px] font-semibold tracking-[-0.03em]">
              Status dos chamados
            </CardTitle>
            <CardDescription className="text-xs">
              Distribuição atual na fila
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-4 pb-5">
            {statusChartData.length > 0 ? (
              <CustomPieChart
                className="h-40 w-full"
                data={statusChartData}
                colorMap={STATUS_COLOR_MAP}
                dataKeys={[{ key: "value", label: "Chamados" }]}
              />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border/70 bg-muted/20 text-sm text-muted-foreground">
                Nenhum chamado cadastrado.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0 lg:col-span-4">
          <CardHeader className="gap-0.5 border-b border-border/60 px-5 py-4">
            <CardTitle className="font-display text-[17px] font-semibold tracking-[-0.03em]">
              Prioridades
            </CardTitle>
            <CardDescription className="text-xs">
              Classificação por urgência
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pt-4 pb-5">
            {priorityChartData.length > 0 ? (
              <CustomPieChart
                className="h-40 w-full"
                data={priorityChartData}
                colorMap={PRIORITY_COLOR_MAP}
                dataKeys={[{ key: "value", label: "Chamados" }]}
              />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border/70 bg-muted/20 text-sm text-muted-foreground">
                Nenhuma prioridade registrada.
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
