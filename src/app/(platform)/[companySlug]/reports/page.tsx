import { getCachedDashboardData } from "@/helpers/services/dashboard/get-dashboard-data";
import { CustomPieChart } from "@/components/charts/pie-chart";
import { CustomBarChart } from "@/components/charts/bar-chart";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HeadingTitle } from "@/components/ui/texts";

type Params = Promise<{ companySlug: string }>;

export default async function ReportsPage({ params }: { params: Params }) {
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

  const productivityChartData = data.collaboratorProductivity.map((item) => ({
    name: item.name,
    atribuídos: item.assigned,
    resolvidos: item.resolved,
    eficiência:
      item.assigned > 0 ? Math.round((item.resolved / item.assigned) * 100) : 0,
  }));

  const sectorChartData = data.sectorTickets.map((item) => ({
    name: item.sector,
    abertos: item.open,
    emAndamento: item.inProgress,
    concluídos: item.completed,
    total: item.open + item.inProgress + item.completed,
  }));

  return (
    <div className="space-y-6">
      <div>
        <HeadingTitle>Relatórios</HeadingTitle>
        <p className="text-muted-foreground">
          Análise detalhada de métricas e performance
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Status</CardTitle>
                <CardDescription>
                  Análise detalhada dos tickets por status atual (aberto, em
                  andamento, concluído)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CustomPieChart
                  data={statusChartData}
                  title=""
                  dataKeys={[{ key: "value", label: "Tickets" }]}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Prioridade</CardTitle>
                <CardDescription>
                  Classificação dos tickets por nível de urgência e importância
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CustomPieChart
                  data={priorityChartData}
                  title=""
                  dataKeys={[{ key: "value", label: "Tickets" }]}
                />
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Análise por Setor</CardTitle>
                <CardDescription>
                  Visão completa da distribuição de tickets por setor
                  organizacional e status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CustomBarChart
                  data={sectorChartData}
                  title=""
                  description=""
                  dataKeys={[
                    { key: "abertos", label: "Abertos" },
                    { key: "emAndamento", label: "Em Andamento" },
                    { key: "concluídos", label: "Concluídos" },
                    { key: "total", label: "Total" },
                  ]}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Produtividade dos Colaboradores</CardTitle>
              </CardHeader>
              <CardContent>
                <CustomBarChart
                  data={productivityChartData}
                  dataKeys={[
                    { key: "atribuídos", label: "Tickets Atribuídos" },
                    { key: "resolvidos", label: "Tickets Resolvidos" },
                    { key: "eficiência", label: "Eficiência (%)" },
                  ]}
                />
              </CardContent>
            </Card>

            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Top Performers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {productivityChartData
                      .sort((a, b) => b.resolvidos - a.resolvidos)
                      .slice(0, 5)
                      .map((collaborator, index) => (
                        <div
                          key={collaborator.name}
                          className="flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                              {index + 1}
                            </div>
                            <span className="font-medium">
                              {collaborator.name}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold">
                              {collaborator.resolvidos} tickets
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {collaborator.eficiência}% eficiência
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Métricas de Setores</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {sectorChartData
                      .sort((a, b) => b.total - a.total)
                      .map((sector) => (
                        <div key={sector.name} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{sector.name}</span>
                            <span>{sector.total} tickets</span>
                          </div>
                          <div className="flex space-x-1">
                            <div
                              className="h-2 bg-red-500 rounded"
                              style={{
                                width: `${(sector.abertos / sector.total) * 100}%`,
                              }}
                              title={`Abertos: ${sector.abertos}`}
                            />
                            <div
                              className="h-2 bg-amber-500 rounded"
                              style={{
                                width: `${(sector.emAndamento / sector.total) * 100}%`,
                              }}
                              title={`Em Andamento: ${sector.emAndamento}`}
                            />
                            <div
                              className="h-2 bg-green-500 rounded"
                              style={{
                                width: `${(sector.concluídos / sector.total) * 100}%`,
                              }}
                              title={`Concluídos: ${sector.concluídos}`}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
