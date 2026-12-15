import { ServerUser } from "@/types/server-user";
import TicketsTabs from "./tickets-tabs";

type Props = {
  companyId: string;
  userId: string;
  manager: ServerUser;
  page: number;
  mine: boolean;
};

export default async function TicketsContent({ companyId, userId, manager, page, mine }: Props) {
  return (
    <TicketsTabs
      companyId={companyId}
      userId={userId}
      manager={manager}
      page={page}
      mine={mine}
    />
  );
}
