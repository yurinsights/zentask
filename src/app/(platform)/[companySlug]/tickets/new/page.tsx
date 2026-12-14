import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";
import { HeadingTitle, PageEyebrow } from "@/components/ui/texts";
import { Metadata } from "next";
import NewTicketActions from "./_components/actions";
import { NewTicketForm } from "./_components/form";
import { requireServerUser } from "@/helpers/server/user/require-server-user";
import { db } from "@/db";
import { sectorTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export const metadata: Metadata = {
  title: "Criar Chamado",
};

export default function NewTicketPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <NewTicketPageContent />
    </Suspense>
  );
}

async function NewTicketPageContent() {
  const user = await requireServerUser();

  const sectors = await db.query.sectorTable.findMany({
    where: eq(sectorTable.companyId, user.company.id),
    orderBy: [sectorTable.name],
    columns: {
      id: true,
      name: true,
    },
  });
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <PageEyebrow>Chamados</PageEyebrow>
          <div className="space-y-1">
            <HeadingTitle>Criar Chamado</HeadingTitle>
            <p className="text-xs leading-snug text-muted-foreground sm:text-sm">
              Registre uma nova solicitação para atendimento por setor
            </p>
          </div>
        </div>
        <NewTicketActions />
      </header>
      <NewTicketForm companySlug={user.company.slug} sectors={sectors} />
    </div>
  );
}
