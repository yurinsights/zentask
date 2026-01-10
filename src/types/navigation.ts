import type { LucideIcon } from "lucide-react";
import type { PermissionKey } from "@/types/permissions";

export type NavItem = {
  title: string;
  url?: string;
  icon?: LucideIcon;
  permissions?: PermissionKey[];
  items?: NavItem[];
};