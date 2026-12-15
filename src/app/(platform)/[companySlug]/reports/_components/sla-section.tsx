import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CustomBarChart } from "@/components/charts/bar-chart";
import { CustomLineChart } from "@/components/charts/line-chart";
import { ReportsData } from "@/modules/reports/types/reports-types";
import { ExternalLink } from "lucide-react";

type Props = {
  data: ReportsData;
  companySlug: string;
};

const PRIORITY_BADGE: Record<string, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

function formatAge(ageHours: number): string {
  if (ageHours < 24) return `${Math.round(ageHours)}h`;
  const days = Math.floor(ageHours / 24);
  const remHours = Math.round(ageHours % 24);
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

export default function SlaSection({ data, companySlug }: Props) {
  const agingChartData = data.aging.map((item) => ({
    name: item.label,
    chamados: item.count,
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tempo Médio de Resolução (h)</CardTitle>
            <CardDescription>
              Evolução semanal dos chamados concluídos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CustomLineChart
              data={data.resolutionTrend.map((item) => ({
                ...item,
                name: item.period,
              }))}
              dataKeys={[{ key: "avgHours", label: "Média (h)" }]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Backlog atual por idade</CardTitle>
            <CardDescription>
              Inclui todos os chamados em aberto ou em andamento, independentemente do período.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CustomBarChart
              data={agingChartData}
              dataKeys={[{ key: "chamados", label: "Chamados" }]}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>10 chamados mais antigos do backlog atual</CardTitle>
            <CardDescription>
              Chamados aguardando atendimento ou conclusão há mais tempo
            </CardDescription>
          </div>
          <Link
            href={`/${companySlug}/tickets/all-tickets`}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Ir para triagem
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {data.oldestTickets.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Nenhum chamado em aberto para os filtros selecionados.
            </p>
          ) : (
            <div className="divide-y rounded-lg border">
              {data.oldestTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">
                        {ticket.ticketNumber ?? "S/N"}
                      </span>
                      <span className="truncate font-medium">
                        {ticket.title}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Setor: {ticket.sectorName} • Status:{" "}
                      {ticket.status === "OPEN" ? "Aberto" : "Em andamento"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {PRIORITY_BADGE[ticket.priority] ?? ticket.priority}
                    </Badge>
                    <Badge variant="secondary" className="tabular-nums">
                      {formatAge(ticket.ageHours)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
