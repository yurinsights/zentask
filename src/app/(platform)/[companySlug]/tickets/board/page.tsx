import { HeadingTitle } from "@/components/ui/texts";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import TicketsBoardContent from "./_components/tickets-board-content";
import { Fallback } from "@/components/common/fallback";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function TicketsBoardPage() {
  const user = await requireServerUser();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Painel de Chamados</HeadingTitle>
        </div>
        <Button asChild>
          <Link href="/tickets/new">
            Novo Chamado
            <Plus className="w-4 h-4" />
          </Link>
        </Button>
      </div>

      <Suspense fallback={<Fallback />}>
        <TicketsBoardContent userId={user.id} />
      </Suspense>
    </div>
  );
}
