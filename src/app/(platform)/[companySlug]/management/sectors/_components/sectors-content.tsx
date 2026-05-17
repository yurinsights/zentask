import { SectorTable } from "@/features/sectors/sector-table";
import { getSectorsForTable } from "@/helpers/services/get-sectors";
import { ServerUser } from "@/types/server-user";

type SectorsContentProps = {
  manager: ServerUser;
  page?: number;
};

export async function SectorsContent({
  manager,
  page = 1,
}: SectorsContentProps) {
  const result = await getSectorsForTable(manager.companyId, page);
  return (
    <SectorTable
      data={result.rows}
      manager={manager} 
      total={result.total}
      currentPage={result.page}
      pageCount={result.pageCount}
      pageSize={result.pageSize}
    />
  );
}
