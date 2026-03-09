"use client"

import { Pie, PieChart, Cell } from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

interface PieChartData {
  name: string
  [key: string]: string | number
}

interface PieChartProps {
  data: PieChartData[]
  title?: string
  description?: string
  dataKeys: {
    key: string
    label: string
  }[]
}

export function CustomPieChart({
  data,
  title,
  dataKeys,
}: PieChartProps) {

  const chartConfig = Object.fromEntries(
    data.map((item, index) => [
      item.name,
      {
        label: item.name,
        color: `var(--chart-${index + 1})`,
      },
    ])
  ) satisfies ChartConfig

  return (
    <div className="w-full">
      {title && (
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        </div>
      )}
      <div className="flex flex-col">
        <div className="flex-1 pb-0">
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-65"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent />}
              />

              {dataKeys.map((metric) => (
                <Pie
                  key={metric.key}
                  data={data}
                  dataKey={metric.key}
                  nameKey="name"
                  outerRadius={100}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={`var(--chart-${index + 1})`}
                    />
                  ))}
                </Pie>
              ))}
            </PieChart>
          </ChartContainer>
        </div>
      </div>
    </div>
  )
}