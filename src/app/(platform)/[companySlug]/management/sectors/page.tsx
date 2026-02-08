import { HeadingTitle } from "@/components/ui/texts";
import { Metadata } from "next";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { SectorTable } from "@/features/sectors/sector-table";
import { getSectorsForTable } from "@/helpers/services/get-sectors";
import { companyPath } from "@/utils/company-path";
import { requireServerUser } from "@/helpers/server/user/require-server-user";

export const metadata: Metadata = {
  title: "Setores",
};
export default async function SectorManagementPage() {
  const manager = await requireServerUser();
  const rows = await getSectorsForTable(manager.companyId);
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Setores</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os setores da empresa
          </h2>
        </div>{" "}
        <Button size={"lg"} asChild>
          <Link href={companyPath(manager.company.slug, "/management/sectors/create")}>
            Adicionar Setor <Plus />
          </Link>
        </Button>
      </div>

      <SectorTable data={rows} manager={manager} />
    </div>
  );
}
