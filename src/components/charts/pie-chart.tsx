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
  className?: string;
  colorMap?: Record<string, string>;
  dataKeys: {
    key: string;
    label: string;
  }[];
}

const translateLabel = (label: string): string => {
  const translations: Record<string, string> = {
    "OPEN": "Abertos",
    "DONE": "Concluídos", 
    "IN_PROGRESS": "Em andamento",
    "low": "Baixa",
    "medium": "Média",
    "high": "Alta",
    "Tickets": "Tickets"
  };
  
  return translations[label] || label;
};

export function CustomPieChart({
  data,
  title,
  className,
  colorMap,
  dataKeys,
}: PieChartProps) {
  const getColor = (name: string, index: number) =>
    colorMap?.[name] ?? `var(--chart-${index + 1})`;

  const chartConfig = Object.fromEntries(
    data.map((item, index) => [
      item.name,
      {
        label: translateLabel(item.name),
        color: getColor(item.name, index),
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

      <div className={className ?? "h-52 w-full"}>
        <ChartContainer config={chartConfig} className="h-full w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />

              {dataKeys.map((metric) => (
                <Pie
                  key={metric.key}
                  data={data}
                  dataKey={metric.key}
                  nameKey="name"
                  innerRadius="58%"
                  outerRadius="86%"
                  paddingAngle={3}
                  cornerRadius={4}
                  stroke="none"
                >
                  {data.map((item, index) => (
                    <Cell key={item.name} fill={getColor(item.name, index)} />
                  ))}
                </Pie>
              ))}
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {data.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs">
          {data.map((item, index) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: getColor(item.name, index) }}
              />
              <span className="text-muted-foreground">
                {translateLabel(item.name)}
              </span>
              <span className="font-medium tabular-nums text-foreground">
                {dataKeys[0] ? item[dataKeys[0].key] : ""}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
