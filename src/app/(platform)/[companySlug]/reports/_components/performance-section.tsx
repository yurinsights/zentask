import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CustomBarChart } from "@/components/charts/bar-chart";
import { ReportsData } from "@/modules/reports/types/reports-types";

type Props = {
  data: ReportsData;
};

export default function PerformanceSection({ data }: Props) {
  const volumeChartData = data.technicians.map((item) => ({
    name: item.name,
    atribuídos: item.assigned,
    resolvidos: item.resolved,
  }));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Volume por Colaborador</CardTitle>
          <CardDescription>
            Criados e resolvidos no período. Chamados compartilhados contam uma vez para cada responsável.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CustomBarChart
            data={volumeChartData}
            dataKeys={[
              { key: "atribuídos", label: "Criados" },
              { key: "resolvidos", label: "Resolvidos" },
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ranking de Performance</CardTitle>
          <CardDescription>
            A taxa indica quantos dos criados no período estão concluídos. O tempo médio considera as conclusões do período.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-2xl border border-border/80">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow className="border-border/75 hover:bg-transparent">
                  <TableHead>#</TableHead>
                  <TableHead>Colaborador</TableHead>
                  <TableHead className="text-right">Criados</TableHead>
                  <TableHead className="text-right">Em Andamento</TableHead>
                  <TableHead className="text-right">Resolvidos</TableHead>
                  <TableHead className="text-right">Taxa</TableHead>
                  <TableHead className="text-right">Tempo Médio</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.technicians.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-20 text-center text-muted-foreground"
                    >
                      Nenhum dado de atribuição no período selecionado.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.technicians.map((tech, index) => (
                    <TableRow key={tech.id}>
                      <TableCell className="font-medium tabular-nums">
                        {index + 1}
                      </TableCell>
                      <TableCell className="font-medium">{tech.name}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {tech.assigned}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {tech.inProgress}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {tech.resolved}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {tech.resolutionRate === null ? "—" : `${tech.resolutionRate}%`}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {tech.avgResolutionHours !== null
                          ? `${tech.avgResolutionHours}h`
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
