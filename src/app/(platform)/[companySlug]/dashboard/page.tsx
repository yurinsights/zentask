import { getCachedDashboardData } from "@/helpers/services/dashboard/get-dashboard-data";
import { CustomPieChart } from "@/components/charts/pie-chart";
import { CustomBarChart } from "@/components/charts/bar-chart";
import { CustomLineChart } from "@/components/charts/line-chart";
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

type Params = Promise<{ companySlug: string }>;

export default async function DashboardPage({ params }: { params: Params }) {
  const { companySlug } = await params;

  const data = await getCachedDashboardData(companySlug);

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
    concluídos: item.completed,
  }));

  const timelineChartData = data.timeline.map((item) => ({
    name: new Date(item.date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    }),
    criados: item.created,
    resolvidos: item.resolved,
  }));

  return (
    <div className="space-y-6">
      <div>
        <HeadingTitle>Dashboard</HeadingTitle>
        <p className="text-muted-foreground">
          Visão geral dos tickets e métricas de performance
        </p>
      </div>

      {/* LEFT CONTENT */ }
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
        </div>
      </div>
    </div>
  );
}
