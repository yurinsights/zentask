import { getCachedReportsData } from "@/helpers/services/reports/get-reports-data";
import { ReportsFilters } from "@/helpers/services/reports/reports-types";
import ReportsFiltersBar from "./reports-filters";
import ReportsTabs from "./reports-tabs";

type Props = {
  companyId: string;
  companySlug: string;
  filters: ReportsFilters;
};

export default async function ReportsContent({
  companyId,
  companySlug,
  filters,
}: Props) {
  const data = await getCachedReportsData(companyId, filters);

  return (
    <div className="space-y-6">
      <ReportsFiltersBar
        filters={filters}
        filterOptions={data.filterOptions}
        data={data}
      />
      <ReportsTabs data={data} companySlug={companySlug} />
    </div>
  );
}
