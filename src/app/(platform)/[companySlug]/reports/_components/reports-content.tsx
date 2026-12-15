import { getCachedReportsData } from "@/modules/reports/queries/get-reports-data";
import { ReportsFilters } from "@/modules/reports/types/reports-types";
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
        key={`${filters.period}-${filters.from}-${filters.to}`}
        filters={filters}
        filterOptions={data.filterOptions}
        data={data}
      />
      <ReportsTabs data={data} companySlug={companySlug} />
    </div>
  );
}
