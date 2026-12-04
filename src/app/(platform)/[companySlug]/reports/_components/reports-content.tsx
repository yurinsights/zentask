import { getCachedDashboardData } from "@/helpers/services/dashboard/get-dashboard-data";
import ReportsTabs from "./reports-tabs";

type Props = {
  companyId: string;
};


export default async function ReportsContent({ companyId }: Props) {
  const data = await getCachedDashboardData(companyId);

  return <ReportsTabs data={data} />;
}

