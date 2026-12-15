import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";
import { ServerUser } from "@/types/server-user";

type Props = {
  companyId: string;
  userId: string;
  manager: ServerUser;
  page: number;
};

const AllTicketsContent = dynamic(() => import("./all-tickets-section"));
const UserTicketsContent = dynamic(() => import("./user-tickets-section"));

import dynamic from "next/dynamic";

export default function TicketsTabs({
  companyId,
  userId,
  manager,
  page,
}: Props) {
  if (!manager.permissions.includes("ticket:assign")) {
    return (
      <Suspense fallback={<Fallback />}>
        <UserTicketsContent companyId={companyId} userId={userId} manager={manager} page={page} />
      </Suspense>
    );
  }

  return (
    <Tabs defaultValue="all" className="space-y-4">
      <TabsList>
        <TabsTrigger value="all">Todos</TabsTrigger>
        <TabsTrigger value="my">Meus Tickets</TabsTrigger>
      </TabsList>
      <TabsContent value="all">
        <Suspense fallback={<Fallback />}>
          <AllTicketsContent
            companyId={companyId}
            manager={manager}
            page={page}
          />
        </Suspense>
      </TabsContent>
      <TabsContent value="my">
        <Suspense fallback={<Fallback />}>
          <UserTicketsContent
            companyId={companyId}
            userId={userId}
            manager={manager}
            page={page}
          />
        </Suspense>
      </TabsContent>
    </Tabs>
  );
}
