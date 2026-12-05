import { HeadingTitle } from "@/components/ui/texts";
import { requirePermission } from "@/helpers/server/user/require-permission";
import TicketsBoardContent from "./_components/tickets-board-content";
import { Fallback } from "@/components/common/fallback";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { companyPath } from "@/utils/company-path";

export default function TicketsBoardPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <TicketsBoardPageContent />
    </Suspense>
  );
}

async function TicketsBoardPageContent() {
  const user = await requirePermission("ticket:kanban:view");

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-0.5">
          <HeadingTitle>Painel de Chamados</HeadingTitle>
          <p className="text-sm text-muted-foreground">
            Acompanhe o fluxo de atendimento por status
          </p>
        </div>
        <Button
          asChild
          size="sm"
          className="h-8 gap-1.5 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.97]"
        >
          <Link href={companyPath(user.company.slug, "/tickets/new")}>
            <Plus className="h-3.5 w-3.5" />
            Novo chamado
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Fallback />}>
        <TicketsBoardContent userId={user.id} companyId={user.companyId} />
      </Suspense>
    </div>
  );
}
