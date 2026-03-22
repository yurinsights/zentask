
import { ServerUser } from "@/types/server-user";
import TicketsTabs from "./tickets-tabs";

type Props = {
  companyId: string;
  userId: string;
  manager: ServerUser;
};

export default async function TicketsContent({ companyId, userId, manager }: Props) {
  return (
      <TicketsTabs
        companyId={companyId}
        userId={userId}
        manager={manager}
      />
  );
}