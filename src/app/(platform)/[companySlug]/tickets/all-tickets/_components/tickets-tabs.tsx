import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import AllTicketsContent from "./all-tickets-section";
import UserTicketsContent from "./user-tickets-section";
import type { ServerUser } from "@/types/server-user";

type Props = {
  companyId: string;
  userId: string;
  manager: ServerUser;
  page: number;
  mine: boolean;
};

export default function TicketsTabs({ mine, ...props }: Props) {
  if (!props.manager.permissions.includes("ticket:assign")) {
    return <UserTicketsContent {...props} />;
  }

  return (
    <div className="space-y-4">
      <nav aria-label="Filtro de chamados" className="inline-flex rounded-lg bg-muted p-1">
        {["Todos", "Meus chamados"].map((label, index) => {
          const selected = mine === (index === 1);
          return (
            <Link key={label} href={index ? "?tab=my" : "?tab=all"}
              aria-current={selected ? "page" : undefined}
              className={buttonVariants({ variant: selected ? "secondary" : "ghost", size: "sm" })}>
              {label}
            </Link>
          );
        })}
      </nav>
      {mine ? <UserTicketsContent {...props} /> : <AllTicketsContent {...props} />}
    </div>
  );
}
