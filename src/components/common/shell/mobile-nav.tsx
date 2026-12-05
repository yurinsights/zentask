"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types/navigation";
import type { ServerUser } from "@/types/server-user";
import { companyPath } from "@/utils/company-path";

interface MobileNavProps {
  user: ServerUser;
  items: NavItem[];
  canCreateTicket: boolean;
}

export function MobileNav({ user, items, canCreateTicket }: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  const buildUrl = (path: string) => companyPath(user.company.slug, path);

  const isRouteActive = (url: string) =>
    pathname === url || pathname.startsWith(url + "/");

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 md:hidden text-muted-foreground hover:text-foreground"
          aria-label="Abrir menu de navegação"
        >
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>

      <SheetContent side="left" className="w-72 p-0 flex flex-col">
        <SheetHeader className="border-b border-border/60 px-4 py-3.5 text-left">
          <SheetTitle className="flex items-center gap-2.5 text-sm font-semibold">
            <Image
              src="/icon-logo.png"
              alt="ZenTask"
              width={24}
              height={24}
              className="h-6 w-6 rounded-md object-contain"
            />
            <span className="truncate">{user.company.name}</span>
          </SheetTitle>
          {user.sector?.name && (
            <Badge
              variant="secondary"
              className="mt-1 w-fit rounded-md px-1.5 text-[11px] font-normal"
            >
              {user.sector.name}
            </Badge>
          )}
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {canCreateTicket && (
            <Button
              asChild
              size="sm"
              className="w-full justify-center gap-1.5"
              onClick={() => setOpen(false)}
            >
              <Link href={buildUrl("/tickets/new")}>
                <Plus className="h-4 w-4" />
                Novo chamado
              </Link>
            </Button>
          )}

          <nav className="space-y-4" aria-label="Navegação mobile">
            {items.map((item) => {
              const Icon = item.icon;

              if (item.url && !item.items?.length) {
                const url = buildUrl(item.url);
                const active = isRouteActive(url);

                return (
                  <Link
                    key={item.title}
                    href={url}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                    )}
                  >
                    {Icon && <Icon className="h-4 w-4 shrink-0" />}
                    <span>{item.title}</span>
                  </Link>
                );
              }

              return (
                <div key={item.title} className="space-y-1">
                  <div className="flex items-center gap-2 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
                    <span>{item.title}</span>
                  </div>
                  <div className="space-y-0.5 pl-2">
                    {item.items?.map((sub) => {
                      if (!sub.url) return null;
                      const subUrl = buildUrl(sub.url);
                      const subActive = isRouteActive(subUrl);

                      return (
                        <Link
                          key={sub.title}
                          href={subUrl}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center rounded-md px-2.5 py-2 text-sm transition-colors duration-150",
                            subActive
                              ? "bg-primary/10 font-medium text-primary"
                              : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                          )}
                        >
                          {sub.title}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        <Separator className="bg-border/60" />
        <div className="px-4 py-3 text-xs text-muted-foreground">
          <p className="truncate font-medium text-foreground">{user.name}</p>
          <p className="truncate">{user.email}</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
