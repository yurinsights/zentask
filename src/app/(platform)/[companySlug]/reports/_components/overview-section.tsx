import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { CustomPieChart } from "@/components/charts/pie-chart";
import { CustomBarChart } from "@/components/charts/bar-chart";
import { DashboardData } from "@/helpers/services/dashboard/dashboard-types";

export default function OverviewSection({ data }: { data: DashboardData }) {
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
    concluídos: item.done,
    total: item.open + item.inProgress + item.done,
  }));

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Status</CardTitle>
          <CardDescription>Distribuição por status</CardDescription>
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

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Setores</CardTitle>
        </CardHeader>
        <CardContent>
          <CustomBarChart
            data={sectorChartData}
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
  );
}
