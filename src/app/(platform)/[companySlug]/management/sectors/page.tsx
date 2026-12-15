import { parsePageParam, type PageParams } from "@/utils/parse-page";
import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import { Metadata } from "next";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { companyPath } from "@/utils/company-path";
import { requirePermission } from "@/modules/auth/guards/require-permission";
import { SectorsContent } from "./_components/sectors-content";
import { Fallback } from "@/components/common/fallback";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Setores",
};
export default function SectorManagementPage(props: PageParams) {
  return (
    <Suspense fallback={<Fallback />}>
      <SectorManagementPageContent {...props} />
    </Suspense>
  );
}

async function SectorManagementPageContent({ searchParams }: PageParams) {
  const page = parsePageParam((await searchParams).page);
  const manager = await requirePermission("user:manage");
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <PageEyebrow>Gestão</PageEyebrow>
          <div className="space-y-1">
            <HeadingTitle>Setores</HeadingTitle>
            <p className="text-xs leading-snug text-muted-foreground sm:text-sm">
              Gerencie os setores e áreas operacionais da empresa
            </p>
          </div>
        </div>
        <Button size="sm" asChild className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-medium">
          <Link
            href={companyPath(
              manager.company.slug,
              "/management/sectors/create",
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar setor
          </Link>
        </Button>
      </header>

      <Suspense fallback={<Fallback />}>
        <SectorsContent manager={manager} page={page} />
      </Suspense>
    </div>
  );
}
