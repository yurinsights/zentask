"use client";

import dynamic from "next/dynamic";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardData } from "@/helpers/services/dashboard/dashboard-types";

type Props = {
  data: DashboardData;
};

const OverviewSection = dynamic(() => import("./overview-section"));
const PerformanceSection = dynamic(() => import("./performance-section"));

export default function ReportsTabs({ data }: Props) {
  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList>
        <TabsTrigger value="overview">Visão Geral</TabsTrigger>
        <TabsTrigger value="performance">Performance</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <OverviewSection data={data} />
      </TabsContent>

      <TabsContent value="performance">
        <PerformanceSection data={data} />
      </TabsContent>
    </Tabs>
  );
}