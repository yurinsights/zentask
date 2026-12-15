import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { TicketRow } from "../types/ticket-row";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AssigneeAvatars({ assignees }: Pick<TicketRow, "assignees">) {
  return (
    <span
      role="img"
      aria-label={assignees.map(person => person.name).join(", ")}
      className="flex shrink-0 items-center -space-x-1.5"
    >
      {assignees.slice(0, 3).map((person) => (
        <Avatar
          key={person.id}
          className="h-6 w-6 ring-2 ring-card"
          title={person.name}
        >
          <AvatarFallback className="bg-primary/12 text-[10px] font-semibold text-primary">
            {getInitials(person.name)}
          </AvatarFallback>
        </Avatar>
      ))}
      {assignees.length > 3 && (
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted font-mono text-[10px] font-semibold text-muted-foreground ring-2 ring-card">
          +{assignees.length - 3}
        </span>
      )}
    </span>
  );
}
