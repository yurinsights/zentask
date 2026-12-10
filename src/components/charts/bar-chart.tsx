"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

interface BarChartData {
  name: string;
  [key: string]: string | number;
}

interface BarChartProps {
  data: BarChartData[];
  title?: string;
  description?: string;
  className?: string;
  dataKeys: {
    key: string;
    label: string;
    color?: string;
  }[];
}

export function CustomBarChart({
  data,
  title,
  description,
  className,
  dataKeys,
}: BarChartProps) {
  const chartConfig = Object.fromEntries(
    dataKeys.map((item) => [
      item.key,
      {
        label: item.label,
        color: item.color || `var(--chart-${dataKeys.indexOf(item) + 1})`,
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
      {description && (
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
      )}
      <ChartContainer className={className ?? "h-64 w-full"} config={chartConfig}>
        <BarChart
          accessibilityLayer
          data={data}
          margin={{ top: 12, left: 8, right: 8, bottom: 4 }}
        >
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            strokeOpacity={0.5}
          />

          <XAxis
            dataKey="name"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
          />

          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />

          {dataKeys.map((item) => (
            <Bar
              key={item.key}
              dataKey={item.key}
              fill={`var(--color-${item.key})`}
              radius={[4, 4, 0, 0]}
              barSize={18}
            />
          ))}
        </BarChart>
      </ChartContainer>
    </div>
  );
}
