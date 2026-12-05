import dynamic from "next/dynamic";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportsData } from "@/helpers/services/reports/reports-types";

type Props = {
  data: ReportsData;
  companySlug: string;
};

const OverviewSection = dynamic(() => import("./overview-section"));
const PerformanceSection = dynamic(() => import("./performance-section"));
const SlaSection = dynamic(() => import("./sla-section"));

export default function ReportsTabs({ data, companySlug }: Props) {
  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList>
        <TabsTrigger value="overview">Visão Geral</TabsTrigger>
        <TabsTrigger value="performance">Performance da Equipe</TabsTrigger>
        <TabsTrigger value="sla">SLA &amp; Gargalos</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <OverviewSection data={data} />
      </TabsContent>

      <TabsContent value="performance">
        <PerformanceSection data={data} />
      </TabsContent>

      <TabsContent value="sla">
        <SlaSection data={data} companySlug={companySlug} />
      </TabsContent>
    </Tabs>
  );
}
