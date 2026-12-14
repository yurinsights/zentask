import Link from "next/link";
import { Icon } from "./icons";

export function AccessLink() {
  return (
    <Link className="zen-action primary" href="/authentication">
      Acessar ZenTask <Icon name="right" />
    </Link>
  );
}
