import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Suspense } from "react";
import { Fallback } from "@/components/common/fallback";
import { ServerUser } from "@/types/server-user";

type Props = {
  companyId: string;
  userId: string;
  manager: ServerUser;
};

const AllTicketsContent = dynamic(() => import("./all-tickets-section"));
const UserTicketsContent = dynamic(() => import("./user-tickets-section"));

import dynamic from "next/dynamic";

export default function TicketsTabs({ companyId, userId, manager }: Props) {
  return (
    <Tabs defaultValue="all" className="space-y-4">
      <TabsList>
        <TabsTrigger value="all">Todos</TabsTrigger>
        <TabsTrigger value="my">Meus</TabsTrigger>
      </TabsList>
      <TabsContent value="all">
        <Suspense fallback={<Fallback />}>
          <AllTicketsContent companyId={companyId} manager={manager} />
        </Suspense>
      </TabsContent>
      <TabsContent value="my">
        <Suspense fallback={<Fallback />}>
          <UserTicketsContent
            companyId={companyId}
            userId={userId}
            manager={manager}
          />
        </Suspense>
      </TabsContent>
    </Tabs>
  );
}
