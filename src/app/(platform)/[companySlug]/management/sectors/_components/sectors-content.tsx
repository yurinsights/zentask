import { SectorTable } from "@/features/sectors/sector-table";
import { getSectorsForTable } from "@/helpers/services/get-sectors";
import { ServerUser } from "@/types/server-user";

export async function SectorsContent({ manager }: { manager: ServerUser }) {
  const rows = await getSectorsForTable(manager.companyId);
  return <SectorTable data={rows} manager={manager} />;
}
