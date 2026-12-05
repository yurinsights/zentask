"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Plus, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { navMain } from "@/constants/sidebar-links";
import { filterNavByPermissions } from "@/lib/filter-nav";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types/navigation";
import type { ServerUser } from "@/types/server-user";
import { companyPath } from "@/utils/company-path";
import { CommandPalette } from "./command-palette";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";

interface AppShellProps {
  user: ServerUser;
  children: React.ReactNode;
}

interface HoverPill {
  left: number;
  width: number;
  visible: boolean;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const [commandOpen, setCommandOpen] = React.useState(false);

  // Sliding hover highlight state (Vercel / Geist style)
  const navRef = React.useRef<HTMLElement>(null);
  const [hoverPill, setHoverPill] = React.useState<HoverPill>({
    left: 0,
    width: 0,
    visible: false,
  });

  const handleNavHover = React.useCallback((el: HTMLElement | null) => {
    const container = navRef.current;
    if (!el || !container) return;
    const containerRect = container.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setHoverPill({
      left: elRect.left - containerRect.left,
      width: elRect.width,
      visible: true,
    });
  }, []);

  const handleNavLeave = React.useCallback(() => {
    setHoverPill((prev) => ({ ...prev, visible: false }));
  }, []);

  const filteredNav = React.useMemo(
    () => filterNavByPermissions(navMain, user.permissions),
    [user.permissions],
  );

  const canCreateTicket = user.permissions.includes("ticket:create");
  const buildUrl = React.useCallback(
    (path: string) => companyPath(user.company.slug, path),
    [user.company.slug],
  );

  const isRouteActive = React.useCallback(
    (url: string) => pathname === url || pathname.startsWith(url + "/"),
    [pathname],
  );

  const isItemActive = React.useCallback(
    (item: NavItem) => {
      if (item.url) {
        return isRouteActive(buildUrl(item.url));
      }
      return (
        item.items?.some((sub) => sub.url && isRouteActive(buildUrl(sub.url))) ??
        false
      );
    },
    [buildUrl, isRouteActive],
  );

  // Expose sibling views for 1-click switching when inside a multi-view domain
  const activeGroupWithSubItems = React.useMemo(
    () =>
      filteredNav.find(
        (item) => item.items && item.items.length > 0 && isItemActive(item),
      ),
    [filteredNav, isItemActive],
  );

  const defaultHomeUrl = React.useMemo(() => {
    const first = filteredNav[0];
    if (first?.url) return buildUrl(first.url);
    if (first?.items?.[0]?.url) return buildUrl(first.items[0].url);
    return buildUrl("/dashboard");
  }, [filteredNav, buildUrl]);

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground antialiased">
      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        navItems={filteredNav}
        companySlug={user.company.slug}
        canCreateTicket={canCreateTicket}
      />

      {/* Unified 2-Tier Sticky Header (52px + 40px, max-w-[1440px]) */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background">
        {/* Tier 1: Workspace Identity + Global Controls (52px) */}
        <div className="mx-auto flex h-13 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-2.5">
            <MobileNav
              user={user}
              items={filteredNav}
              canCreateTicket={canCreateTicket}
            />

            <Link
              href={defaultHomeUrl}
              className="flex shrink-0 items-center rounded-md transition-opacity duration-150 hover:opacity-80 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Ir para o início do ZenTask"
            >
              <Image
                src="/icon-logo.png"
                alt="ZenTask"
                width={24}
                height={24}
                className="h-6 w-6 rounded-md object-contain"
                priority
              />
            </Link>

            <span
              className="select-none text-base font-light text-border"
              aria-hidden="true"
            >
              /
            </span>

            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-sm font-semibold tracking-tight text-foreground">
                {user.company.name}
              </span>
              {user.sector?.name && (
                <Badge
                  variant="secondary"
                  className="hidden h-5 rounded-md px-1.5 text-[11px] font-medium text-muted-foreground sm:inline-flex"
                >
                  {user.sector.name}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Command Palette Trigger */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCommandOpen(true)}
              className="h-8 gap-2 border-border/70 bg-muted/40 px-2.5 text-xs font-normal text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-muted/70 hover:text-foreground active:scale-[0.97] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline-block">Buscar...</span>
              <kbd className="hidden rounded border border-border/70 bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground md:inline-block">
                Ctrl K
              </kbd>
            </Button>

            {/* Primary Action */}
            {canCreateTicket && (
              <Button
                asChild
                size="sm"
                className="h-8 gap-1.5 px-3 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.97]"
              >
                <Link href={buildUrl("/tickets/new")}>
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Novo chamado</span>
                </Link>
              </Button>
            )}

            <ThemeToggle />
            <UserMenu user={user} />
          </div>
        </div>

        {/* Tier 2: Horizontal Nav with Sliding Hover Pill + Contextual Sub-View Switcher (40px) */}
        <div className="hidden md:block">
          <div className="mx-auto flex h-10 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
            <nav
              ref={navRef}
              onMouseLeave={handleNavLeave}
              className="relative -ml-2.5 flex h-full items-center gap-0.5"
              aria-label="Navegação principal"
            >
              {/* Sliding hover background pill (GPU transform + width) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-0 h-7 -translate-y-1/2 rounded-md bg-accent/70 transition-[transform,width,opacity] duration-150 ease-[var(--ease-out)] motion-reduce:transition-none"
                style={{
                  transform: `translateX(${hoverPill.left}px)`,
                  width: `${hoverPill.width}px`,
                  opacity: hoverPill.visible ? 1 : 0,
                }}
              />

              {filteredNav.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);

                if (item.url && !item.items?.length) {
                  return (
                    <Link
                      key={item.title}
                      href={buildUrl(item.url)}
                      onMouseEnter={(e) => handleNavHover(e.currentTarget)}
                      onFocus={(e) => handleNavHover(e.currentTarget)}
                      className={cn(
                        "relative z-10 flex h-full items-center gap-1.5 px-2.5 text-[13px] transition-colors duration-150",
                        active
                          ? "font-medium text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {Icon && (
                        <Icon
                          className={cn(
                            "h-3.5 w-3.5 shrink-0",
                            active ? "text-primary" : "text-muted-foreground",
                          )}
                        />
                      )}
                      <span>{item.title}</span>
                      {active && (
                        <span className="absolute inset-x-2.5 -bottom-px h-[2px] rounded-full bg-primary" />
                      )}
                    </Link>
                  );
                }

                return (
                  <DropdownMenu key={item.title}>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        onMouseEnter={(e) => handleNavHover(e.currentTarget)}
                        onFocus={(e) => handleNavHover(e.currentTarget)}
                        className={cn(
                          "relative z-10 flex h-full items-center gap-1.5 px-2.5 text-[13px] transition-colors duration-150 focus-visible:outline-none cursor-pointer",
                          active
                            ? "font-medium text-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {Icon && (
                          <Icon
                            className={cn(
                              "h-3.5 w-3.5 shrink-0",
                              active ? "text-primary" : "text-muted-foreground",
                            )}
                          />
                        )}
                        <span>{item.title}</span>
                        <ChevronDown className="h-3 w-3 opacity-60" />
                        {active && (
                          <span className="absolute inset-x-2.5 -bottom-px h-[2px] rounded-full bg-primary" />
                        )}
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="start"
                      sideOffset={6}
                      className="min-w-48 border-border/70 p-1"
                    >
                      {item.items?.map((sub) => {
                        if (!sub.url) return null;
                        const subUrl = buildUrl(sub.url);
                        const subActive = isRouteActive(subUrl);

                        return (
                          <DropdownMenuItem
                            key={sub.title}
                            asChild
                            className={cn(
                              "cursor-pointer text-[13px]",
                              subActive &&
                                "bg-primary/10 font-medium text-primary",
                            )}
                          >
                            <Link href={subUrl}>{sub.title}</Link>
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              })}
            </nav>

            {/* 1-Click Contextual Sub-Navigation Pill */}
            {activeGroupWithSubItems?.items && (
              <div
                className="flex items-center gap-0.5 rounded-lg border border-border/50 bg-muted/50 p-0.5"
                role="navigation"
                aria-label={`Subseções de ${activeGroupWithSubItems.title}`}
              >
                {activeGroupWithSubItems.items.map((sub) => {
                  if (!sub.url) return null;
                  const subUrl = buildUrl(sub.url);
                  const subActive = isRouteActive(subUrl);

                  return (
                    <Link
                      key={sub.title}
                      href={subUrl}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs transition-[color,background-color] duration-150",
                        subActive
                          ? "bg-background font-medium text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {sub.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Canvas (aligned to max-w-[1440px]) */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-7 pb-14 sm:px-6 lg:px-10">
        {children}
      </main>
    </div>
  );
}
