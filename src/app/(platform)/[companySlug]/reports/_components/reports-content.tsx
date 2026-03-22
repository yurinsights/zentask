import { getCachedDashboardData } from "@/helpers/services/dashboard/get-dashboard-data";
import ReportsTabs from "./reports-tabs";

type Props = {
  companySlug: string;
};


export default async function ReportsContent({ companySlug }: Props) {
  const data = await getCachedDashboardData(companySlug);

  return <ReportsTabs data={data} />;
}

