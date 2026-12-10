"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Building2, ChevronRight, Plus, Search } from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { navMain } from "@/constants/sidebar-links";
import { filterNavByPermissions } from "@/lib/filter-nav";
import type { NavItem } from "@/types/navigation";
import type { ServerUser } from "@/types/server-user";
import { companyPath } from "@/utils/company-path";
import { CommandPalette } from "./command-palette";
import { UserMenu } from "./user-menu";

interface AppShellProps {
  user: ServerUser;
  children: React.ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const [commandOpen, setCommandOpen] = React.useState(false);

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

  const defaultHomeUrl = React.useMemo(() => {
    const first = filteredNav[0];
    if (first?.url) return buildUrl(first.url);
    if (first?.items?.[0]?.url) return buildUrl(first.items[0].url);
    return buildUrl("/dashboard");
  }, [filteredNav, buildUrl]);

  const getBreadcrumb = () => {
    for (const item of filteredNav) {
      if (item.url && isRouteActive(buildUrl(item.url))) {
        return { group: null as string | null, page: item.title };
      }
      if (item.items) {
        const sub = item.items.find(
          (s) => s.url && isRouteActive(buildUrl(s.url)),
        );
        if (sub) {
          return { group: item.title, page: sub.title };
        }
      }
    }
    if (pathname.includes("/tickets/new")) {
      return { group: "Chamados", page: "Novo chamado" };
    }
    return { group: null as string | null, page: "Workspace" };
  };

  const breadcrumb = getBreadcrumb();

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "17rem",
          "--sidebar-width-icon": "3.5rem",
        } as React.CSSProperties
      }
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Pular para o conteúdo
      </a>

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        navItems={filteredNav}
        companySlug={user.company.slug}
        canCreateTicket={canCreateTicket}
      />

      {/* Grounded Sidebar sharing bg-sidebar seamlessly with site-header */}
      <Sidebar
        collapsible="icon"
        variant="sidebar"
        className="border-r-0! border-l-0!"
      >
        <SidebarHeader className="flex h-16 justify-center px-4 pt-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:pt-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip="ZenTask"
                className="h-11 px-2 hover:bg-transparent active:bg-transparent group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
              >
                <Link href={defaultHomeUrl}>
                  <Image
                    src="/letter-logo.png"
                    alt="ZenTask"
                    width={160}
                    height={40}
                    className="h-8 w-auto object-contain group-data-[collapsible=icon]:hidden"
                    priority
                  />
                  <Image
                    src="/icon-logo.png"
                    alt="ZenTask"
                    width={28}
                    height={28}
                    className="hidden size-7 shrink-0 object-contain group-data-[collapsible=icon]:block"
                    priority
                  />
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent className="px-3 py-2 group-data-[collapsible=icon]:px-0">
          <SidebarGroup className="px-1 py-1 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:py-2">
            <SidebarGroupContent>
              <SidebarMenu className="gap-1 group-data-[collapsible=icon]:gap-2">
                {filteredNav.map((item: NavItem) => {
                  const Icon = item.icon;

                  if (item.url && !item.items?.length) {
                    const url = buildUrl(item.url);
                    const active = isRouteActive(url);

                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          tooltip={item.title}
                          className="h-10 rounded-lg px-2.5 text-sm text-muted-foreground transition-[background-color,color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-background/60 hover:text-foreground active:scale-[0.98] data-[active=true]:border data-[active=true]:border-border/70 data-[active=true]:bg-background/80 data-[active=true]:font-medium data-[active=true]:text-foreground [&>svg]:size-[18px] group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
                        >
                          <Link href={url}>
                            {Icon && (
                              <Icon
                                className={
                                  active ? "text-primary" : undefined
                                }
                              />
                            )}
                            <span className="group-data-[collapsible=icon]:hidden">
                              {item.title}
                            </span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  }

                  const hasActiveSub =
                    item.items?.some(
                      (sub) => sub.url && isRouteActive(buildUrl(sub.url)),
                    ) ?? false;

                  return (
                    <Collapsible
                      key={item.title}
                      asChild
                      defaultOpen={hasActiveSub}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            tooltip={item.title}
                            isActive={hasActiveSub}
                            className="h-10 rounded-lg px-2.5 text-sm text-muted-foreground transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] hover:bg-background/60 hover:text-foreground active:scale-[0.98] data-[active=true]:bg-transparent data-[active=true]:font-medium data-[active=true]:text-foreground [&>svg]:size-[18px] group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
                          >
                            {Icon && (
                              <Icon
                                className={
                                  hasActiveSub ? "text-primary" : undefined
                                }
                              />
                            )}
                            <span className="group-data-[collapsible=icon]:hidden">
                              {item.title}
                            </span>
                            <ChevronRight className="ml-auto transition-transform duration-150 ease-[var(--ease-out)] group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub className="mt-0.5 gap-0.5 border-sidebar-border/60 py-0.5">
                            {item.items?.map((sub) => {
                              if (!sub.url) return null;
                              const subUrl = buildUrl(sub.url);
                              const subActive = isRouteActive(subUrl);

                              return (
                                <SidebarMenuSubItem key={sub.title}>
                                  <SidebarMenuSubButton
                                    asChild
                                    isActive={subActive}
                                    className="h-9 rounded-lg px-2.5 text-sm text-muted-foreground hover:bg-background/60 hover:text-foreground data-[active=true]:border data-[active=true]:border-border/70 data-[active=true]:bg-background/80 data-[active=true]:font-medium data-[active=true]:text-foreground"
                                  >
                                    <Link href={subUrl}>
                                      <span>{sub.title}</span>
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
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-4 group-data-[collapsible=icon]:p-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip={
                  user.sector?.name
                    ? `${user.company.name} · ${user.sector.name}`
                    : user.company.name
                }
                className="h-auto min-h-10 gap-2.5 rounded-lg border border-border/60 bg-background/60 px-2.5 py-2 transition-colors duration-150 hover:bg-background group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:min-h-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0!"
              >
                <Link href={defaultHomeUrl}>
                  <Building2 className="size-4 shrink-0 text-muted-foreground" />
                  <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate text-xs font-medium text-sidebar-foreground">
                      {user.company.name}
                    </span>
                    {user.sector?.name && (
                      <span className="truncate font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {user.sector.name}
                      </span>
                    )}
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      {/* Main Column sharing bg-sidebar on header, framing the bordered rounded-2xl content container */}
      <SidebarInset className="bg-sidebar">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center bg-sidebar px-2 pt-2 sm:px-3">
          <div className="flex w-full items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <SidebarTrigger className="-ml-0.5 rounded-lg" />
            <Separator
              orientation="vertical"
              className="data-[orientation=vertical]:h-4"
            />

            <Breadcrumb>
              <BreadcrumbList>
                {breadcrumb.group && (
                  <>
                    <BreadcrumbItem className="hidden sm:inline-flex">
                      <span className="text-muted-foreground">
                        {breadcrumb.group}
                      </span>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden sm:inline-flex" />
                  </>
                )}
                <BreadcrumbItem>
                  <BreadcrumbPage className="font-medium">
                    {breadcrumb.page}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-lg border border-border/60 bg-background/60 px-2.5 py-1 xl:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
              </span>
              <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Online
              </span>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCommandOpen(true)}
              className="h-8 gap-2 rounded-lg border-border/70 bg-background/70 px-2.5 text-xs font-normal text-muted-foreground hover:bg-background hover:text-foreground"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline-block">Comandos...</span>
              <kbd className="hidden rounded border border-border/70 bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground md:inline-block">
                Ctrl K
              </kbd>
            </Button>

            {canCreateTicket && (
              <Button
                asChild
                size="sm"
                className="h-8 gap-1.5 rounded-lg px-3 text-xs"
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
        </header>

        {/* Bordered Rounded Content Container fluidly tracking sidebar width */}
        <div className="flex flex-1 flex-col px-2 pt-2 pb-2 sm:px-3 sm:pb-3">
          <div
            id="main-content"
            className="flex w-full flex-1 flex-col rounded-2xl border border-border/70 bg-background"
          >
            <div className="w-full flex-1 px-4 pt-8 pb-6 sm:px-6 lg:px-8">
              {children}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
