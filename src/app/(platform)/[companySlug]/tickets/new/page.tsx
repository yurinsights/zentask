import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";
import { HeadingTitle } from "@/components/ui/texts";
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
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Criar Chamado</HeadingTitle>
        </div>
        <NewTicketActions />
      </div>
      <NewTicketForm companySlug={user.company.slug} sectors={sectors} />
    </div>
  );
}
