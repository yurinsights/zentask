"use client";

import { Pie, PieChart, Cell, ResponsiveContainer } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

interface PieChartData {
  name: string;
  [key: string]: string | number;
}

interface PieChartProps {
  data: PieChartData[];
  title?: string;
  description?: string;
  dataKeys: {
    key: string;
    label: string;
  }[];
}

const translateLabel = (label: string): string => {
  const translations: Record<string, string> = {
    "OPEN": "Abertos",
    "DONE": "Concluídos", 
    "IN_PROGRESS": "Em Andamento",
    "low": "Baixa",
    "medium": "Média",
    "high": "Alta",
    "Tickets": "Tickets"
  };
  
  return translations[label] || label;
};

export function CustomPieChart({ data, title, dataKeys }: PieChartProps) {
  const chartConfig = Object.fromEntries(
    data.map((item, index) => [
      item.name,
      {
        label: translateLabel(item.name),
        color: `var(--chart-${index + 1})`,
      },
    ]),
  ) satisfies ChartConfig;

  return (
    <div className="w-full">
      {title && (
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        </div>
      )}

      <div className="w-full h-35 sm:h-40 md:h-60">
        <ChartContainer config={chartConfig} className="w-full h-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />

              {dataKeys.map((metric) => (
                <Pie
                  key={metric.key}
                  data={data}
                  dataKey={metric.key}
                  nameKey="name"
                  outerRadius="80%"
                >
                  {data.map((entry, index) => (
                    <Cell key={index} fill={`var(--chart-${index + 1})`} />
                  ))}
                </Pie>
              ))}
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  );
}
