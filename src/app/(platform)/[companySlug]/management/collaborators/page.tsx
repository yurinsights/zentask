import { Suspense } from "react";
import { HeadingTitle } from "@/components/ui/texts";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { companyPath } from "@/utils/company-path";
import { requirePermission } from "@/helpers/server/user/require-permission";
import { CollaboratorsContent } from "./_components/collaborators-content";
import { Fallback } from "@/components/common/fallback";

export default function CollaboratorsPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <CollaboratorsPageContent />
    </Suspense>
  );
}

async function CollaboratorsPageContent() {
  const manager = await requirePermission("user:manage");

  return (
    <div className="grid gap-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Colaboradores</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os colaboradores da empresa
          </h2>
        </div>

        <Button size="default" asChild>
          <Link
            href={companyPath(
              manager.company.slug,
              "/management/collaborators/create"
            )}
          >
            Adicionar Colaborador <Plus />
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Fallback />}>
        <CollaboratorsContent manager={manager} />
      </Suspense>
    </div>
  );
}