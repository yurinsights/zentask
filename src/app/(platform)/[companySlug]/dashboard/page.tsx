import { getCachedDashboardData } from "@/helpers/services/dashboard/get-dashboard-data";
import { CustomPieChart } from "@/components/charts/pie-chart";
import { CustomBarChart } from "@/components/charts/bar-chart";
import { StatsCard } from "@/components/charts/stats-card";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { HeadingTitle } from "@/components/ui/texts";
import { Plus, Ticket, Building2, Users } from "lucide-react";
import { QuickActionCard } from "./_components/quick-action-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CustomLineChart } from "@/components/charts/line-chart";
import { months } from "@/utils/months";
import type { TimelineFilter } from "@/helpers/services/dashboard/dashboard-types";

type Params = Promise<{ companySlug: string }>;

export default async function DashboardPage({ 
  params, 
  searchParams 
}: { 
  params: Params; 
  searchParams: Promise<{ filter?: TimelineFilter }>;
}) {
  const { companySlug } = await params;
  const { filter = "year" } = await searchParams;

  const data = await getCachedDashboardData(companySlug, filter);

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
    done: item.done,
  }));

  let timelineChartData;

  if (filter === "last30days") {
    const now = new Date();
    const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
    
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

  return (
    <div className="space-y-6">
      <div>
        <HeadingTitle>Dashboard</HeadingTitle>
        <p className="text-sm md:text-md text-muted-foreground">
          Visão geral dos tickets e métricas de performance
        </p>
      </div>

      {/* MOBILE TABS */}
      <div className="2xl:hidden">
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="charts">Gráficos</TabsTrigger>
            <TabsTrigger value="actions">Ações</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <StatsCard
              title="Total de Tickets"
              value={data.totalTickets}
              description="Todos os tickets registrados no sistema"
            />

            <StatsCard
              title="Tickets Abertos"
              value={data.openTickets}
              description="Tickets aguardando atendimento"
            />

            <StatsCard
              title="Tickets Concluídos"
              value={data.completedTickets}
              description="Tickets finalizados com sucesso"
            />
          </TabsContent>

          <TabsContent value="actions">
            <div className="grid grid-cols-2 gap-3">
              <QuickActionCard
                title="Novo Ticket"
                icon={Plus}
                href={`/${companySlug}/tickets/new`}
              />

              <QuickActionCard
                title="Ver Tickets"
                icon={Ticket}
                href={`/${companySlug}/tickets/all-tickets`}
              />

              <QuickActionCard
                title="Gerenciar Setores"
                icon={Building2}
                href={`/${companySlug}/management/sectors`}
              />

              <QuickActionCard
                title="Colaboradores"
                icon={Users}
                href={`/${companySlug}/management/collaborators`}
              />
            </div>
          </TabsContent>

          <TabsContent value="charts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Evolução de Tickets</CardTitle>
                <CardDescription>
                  Timeline dos últimos 30 dias mostrando tickets criados vs
                  resolvidos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CustomLineChart
                  data={timelineChartData}
                  dataKeys={[
                    { key: "criados", label: "Criados" },
                    { key: "resolvidos", label: "Resolvidos" },
                  ]}
                />
              </CardContent>
            </Card>
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Status dos Tickets</CardTitle>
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
                  <CardTitle>Prioridades</CardTitle>
                </CardHeader>
                <CardContent>
                  <CustomPieChart
                    data={priorityChartData}
                    dataKeys={[{ key: "value", label: "Tickets" }]}
                  />
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Tickets por Setor</CardTitle>
                <CardDescription>
                  Distribuição por setor organizacional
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
          </TabsContent>
        </Tabs>
      </div>

      {/* DESKTOP CONTENT */}
      <div className="2xl:grid grid-cols-1 2xl:grid-cols-4 gap-6 hidden">
        {/* LEFT CONTENT */}
        <div className="lg:col-span-3 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-2 2xl:grid-cols-3 gap-4">
            <StatsCard
              title="Total de Tickets"
              value={data.totalTickets}
              description="Todos os tickets registrados no sistema"
            />

            <StatsCard
              title="Tickets Abertos"
              value={data.openTickets}
              description="Tickets aguardando atendimento"
            />

            <div className="col-span-2 2xl:col-span-1">
              <StatsCard
                title="Tickets Concluídos"
                value={data.completedTickets}
                description="Tickets finalizados com sucesso"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 2xl:grid-cols-4 gap-3 md:gap-4">
            <QuickActionCard
              title="Novo Ticket"
              icon={Plus}
              href={`/${companySlug}/tickets/new`}
            />

            <QuickActionCard
              title="Ver Tickets"
              icon={Ticket}
              href={`/${companySlug}/tickets/all-tickets`}
            />

            <QuickActionCard
              title="Gerenciar Setores"
              icon={Building2}
              href={`/${companySlug}/management/sectors`}
            />

            <QuickActionCard
              title="Colaboradores"
              icon={Users}
              href={`/${companySlug}/management/collaborators`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Evolução de Tickets</CardTitle>
                <CardDescription>
                  Timeline dos últimos 30 dias mostrando tickets criados vs
                  resolvidos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CustomLineChart
                  data={timelineChartData}
                  dataKeys={[
                    { key: "criados", label: "Criados" },
                    { key: "resolvidos", label: "Resolvidos" },
                  ]}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Tickets por Setor</CardTitle>
                <CardDescription>
                  Distribuição por setor organizacional
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CustomBarChart
                  data={sectorChartData}
                  dataKeys={[
                    { key: "abertos", label: "Abertos" },
                    { key: "done", label: "Concluídos" },
                  ]}
                />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status dos Tickets</CardTitle>
              <CardDescription>Distribuição atual por status</CardDescription>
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
              <CardTitle>Prioridades</CardTitle>
              <CardDescription>
                Classificação por nível de urgência
              </CardDescription>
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
