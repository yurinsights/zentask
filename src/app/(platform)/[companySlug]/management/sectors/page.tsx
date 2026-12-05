import { HeadingTitle } from "@/components/ui/texts";
import { Metadata } from "next";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { companyPath } from "@/utils/company-path";
import { requirePermission } from "@/helpers/server/user/require-permission";
import { SectorsContent } from "./_components/sectors-content";
import { Fallback } from "@/components/common/fallback";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Setores",
};
export default function SectorManagementPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <SectorManagementPageContent />
    </Suspense>
  );
}

async function SectorManagementPageContent() {
  const manager = await requirePermission("user:manage");
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Setores</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os setores da empresa
          </h2>
        </div>{" "}
        <Button size={"default"} asChild>
          <Link
            href={companyPath(
              manager.company.slug,
              "/management/sectors/create",
            )}
          >
            Adicionar Setor <Plus />
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Fallback />}>
        <SectorsContent manager={manager} />
      </Suspense>
    </div>
  );
}
