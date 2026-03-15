"use client";

import { CartesianGrid, Line, LineChart, XAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

interface LineChartData {
  name: string;
  [key: string]: string | number;
}

interface LineChartProps {
  data: LineChartData[];
  title?: string;
  description?: string;
  dataKeys: {
    key: string;
    label: string;
    color?: string;
  }[];
}

export function CustomLineChart({
  data,
  title,
  description,
  dataKeys,
}: LineChartProps) {
  const chartConfig = Object.fromEntries(
    dataKeys.map((item, index) => [
      item.key,
      {
        label: item.label,
        color: item.color ?? `var(--chart-${index + 1})`,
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

      <ChartContainer config={chartConfig}>
        <LineChart
          accessibilityLayer
          data={data}
          margin={{
            top: 10,
            left: 12,
            right: 12,
            bottom: 27,
          }}
        >
          <CartesianGrid vertical={false} />

          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tickMargin={40}
          />

          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />

          {dataKeys.map((item) => (
            <Line
              key={item.key}
              type="natural"
              dataKey={item.key}
              stroke={`var(--color-${item.key})`}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ChartContainer>
    </div>
  );
}
