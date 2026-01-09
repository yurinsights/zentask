"use client";

import * as React from "react";

import { NavMain } from "@/components/common/sidebar/nav-main";
import { NavUser } from "@/components/common/sidebar/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { navMain, data } from "@/constants/sidebar-links";
import Image from "next/image";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar className="ml-1 pr-4" {...props}>
      <SidebarHeader className="px-3 space-y-3 pt-5 md:px-2 md:pt-3">
        <Image
          src={"/letter-logo.png"}
          alt={"System logo"}
          width={600}
          height={600}
          className="w-28"
        />
        <NavUser user={data.user} />
      </SidebarHeader>
      <SidebarContent className="px-0.5 pt-0 md:px-0 md:pt-0">
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter className="px-0.5 pb-5 md:px-1.5 md:pb-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="py-4.5" asChild>
              <Button variant="destructive" className="w-full justify-start">
                <LogOut /> Sair
              </Button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
