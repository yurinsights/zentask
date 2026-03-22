import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CustomBarChart } from "@/components/charts/bar-chart";
import { DashboardData } from "@/helpers/services/dashboard/dashboard-types";

type Props = {
  data: DashboardData;
};

type Productivity = {
  name: string;
  atribuídos: number;
  resolvidos: number;
  eficiência: number;
};

export default function PerformanceSection({ data }: Props) {
  const productivityChartData: Productivity[] =
    data.collaboratorProductivity.map((item) => ({
      name: item.name,
      atribuídos: item.assigned,
      resolvidos: item.resolved,
      eficiência:
        item.assigned > 0
          ? Math.round((item.resolved / item.assigned) * 100)
          : 0,
    }));

  const top = [...productivityChartData]
    .sort((a, b) => b.resolvidos - a.resolvidos)
    .slice(0, 5);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Produtividade</CardTitle>
        </CardHeader>
        <CardContent>
          <CustomBarChart
            data={productivityChartData}
            dataKeys={[
              { key: "atribuídos", label: "Atribuídos" },
              { key: "resolvidos", label: "Resolvidos" },
              { key: "eficiência", label: "Eficiência (%)" },
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Performers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {top.map((c, i) => (
            <div
              key={c.name}
              className="flex items-center justify-between"
            >
              <span className="font-medium">
                {i + 1}. {c.name}
              </span>
              <span className="text-sm text-muted-foreground">
                {c.resolvidos} tickets
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}