import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import { requirePermission } from "@/modules/auth/guards/require-permission";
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
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <PageEyebrow>Chamados</PageEyebrow>
          <div className="space-y-1">
            <HeadingTitle>Painel de Chamados</HeadingTitle>
            <p className="text-xs leading-snug text-muted-foreground sm:text-sm">
              Acompanhe o fluxo de atendimento por status
            </p>
          </div>
        </div>
        {user.permissions.includes("ticket:create") && (
          <Button
            asChild
            size="sm"
            className="h-9 gap-1.5 rounded-xl px-3.5 text-xs font-medium"
          >
            <Link href={companyPath(user.company.slug, "/tickets/new")}>
              <Plus className="h-3.5 w-3.5" />
              Novo chamado
            </Link>
          </Button>
        )}
      </header>

      <Suspense fallback={<Fallback />}>
        <TicketsBoardContent />
      </Suspense>
    </div>
  );
}
