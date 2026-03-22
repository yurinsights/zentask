import { HeadingTitle } from "@/components/ui/texts";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import TicketsBoardContent from "./_components/tickets-board-content";
import { Fallback } from "@/components/common/fallback";
import { Suspense } from "react";

export default async function TicketsBoardPage() {
  const user = await requireServerUser();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Painel de Chamados</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja os chamados organizados por status e acompanhe o progresso de
            cada um.
          </h2>
        </div>
      </div>

      <Suspense fallback={<Fallback />}>
        <TicketsBoardContent userId={user.id} />
      </Suspense>
    </div>
  );
}