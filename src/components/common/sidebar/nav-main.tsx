"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

import { cn } from "@/lib/utils";
import type { NavItem } from "@/types/navigation";
import { companyPath } from "@/utils/company-path";

interface NavMainProps {
  items: NavItem[];
  userCompanySlug: string;
}

export function NavMain({ items, userCompanySlug }: NavMainProps) {
  const pathname = usePathname();

  const buildUrl = (path: string) => companyPath(userCompanySlug, path);

  return (
    <SidebarGroup>
      <SidebarMenu className="space-y-1">
        {items.map((item) => {
          const hasSubItems = !!item.items?.length;

          const itemUrl = item.url ? buildUrl(item.url) : undefined;
          const isActive = itemUrl
            ? pathname === itemUrl || pathname.startsWith(itemUrl + "/")
            : item.items?.some(
                (sub) =>
                  pathname === buildUrl(sub.url!) ||
                  pathname.startsWith(buildUrl(sub.url!) + "/"),
              );

          if (!hasSubItems && itemUrl) {
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  className={cn(
                    "py-4.5 cursor-pointer transition-all hover:bg-primary/5",
                    isActive &&
                      "bg-primary/5 text-primary font-semibold pointer-events-none",
                  )}
                >
                  <Link href={itemUrl}>
                    {item.icon && <item.icon className="mr-2" />}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          }

          return (
            <Collapsible
              key={item.title}
              defaultOpen={isActive}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={item.title}
                    className="cursor-pointer transition-all flex items-center"
                  >
                    {item.icon && <item.icon className="mr-2" />}
                    <span>{item.title}</span>
                    <ChevronRight className="ml-auto transition-all group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => {
                      const subUrl = buildUrl(subItem.url!);
                      const subActive =
                        pathname === subUrl ||
                        pathname.startsWith(subUrl + "/");

                      return (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton
                            asChild
                            className={cn(
                              "w-full",
                              subActive &&
                                "bg-primary/10 text-primary font-medium",
                            )}
                          >
                            <Link href={subUrl}>
                              <span>{subItem.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      );
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
