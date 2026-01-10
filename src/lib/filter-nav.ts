import type { PermissionKey } from "@/types/permissions";

type NavItem = {
  title: string;
  url?: string;
  permissions?: PermissionKey[];
  items?: NavItem[];
};

export function filterNavByPermissions(
  nav: NavItem[],
  permissions: PermissionKey[]
): NavItem[] {
  return nav
    .filter(item =>
      !item.permissions ||
      item.permissions.some(p => permissions.includes(p))
    )
    .map(item => ({
      ...item,
      items: item.items?.filter(sub =>
        !sub.permissions ||
        sub.permissions.some(p => permissions.includes(p))
      ),
    }))
    .filter(item => !item.items || item.items.length > 0);
}