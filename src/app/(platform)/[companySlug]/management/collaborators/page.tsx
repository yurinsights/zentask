import { parsePageParam, type PageParams } from "@/utils/parse-page";
import { Suspense } from "react";
import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { companyPath } from "@/utils/company-path";
import { requirePermission } from "@/modules/auth/guards/require-permission";
import { CollaboratorsContent } from "./_components/collaborators-content";
import { Fallback } from "@/components/common/fallback";

export default function CollaboratorsPage(props: PageParams) {
  return (
    <Suspense fallback={<Fallback />}>
      <CollaboratorsPageContent {...props} />
    </Suspense>
  );
}

async function CollaboratorsPageContent({ searchParams }: PageParams) {
  const page = parsePageParam((await searchParams).page);
  const manager = await requirePermission("user:manage");

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <PageEyebrow>Gestão</PageEyebrow>
          <div className="space-y-1">
            <HeadingTitle>Colaboradores</HeadingTitle>
            <p className="text-xs leading-snug text-muted-foreground sm:text-sm">
              Gerencie os colaboradores, cargos e permissões da empresa
            </p>
          </div>
        </div>

        <Button size="sm" asChild className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-medium">
          <Link
            href={companyPath(
              manager.company.slug,
              "/management/collaborators/create"
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar colaborador
          </Link>
        </Button>
      </header>

      <Suspense fallback={<Fallback />}>
        <CollaboratorsContent manager={manager} page={page} />
      </Suspense>
    </div>
  );
}
