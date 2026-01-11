"use client";

import * as React from "react";

import { NavMain } from "@/components/common/sidebar/nav-main";
import { NavUser } from "@/components/common/sidebar/nav-user";
import type { PermissionKey } from "@/types/permissions";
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
import { navMain } from "@/constants/sidebar-links";
import Image from "next/image";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";
import { ConfirmationDialog } from "../confirmation-dialog";
import { filterNavByPermissions } from "@/lib/filter-nav";

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  user: {
    name: string;
    email: string;
    image: string;
    permissions: PermissionKey[];
  };
};

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  const router = useRouter();
  const [openConfirmationDialog, setOpenConfirmationDialog] = useState(false);

  const handleLogout = async () => {
    await authClient.signOut();
    toast.success("Deslogado com sucesso");
    router.push("/authentication");
  };

  const filteredNav = React.useMemo(
    () => filterNavByPermissions(navMain, user.permissions),
    [user.permissions]
  );
  return (
    <>
      <Sidebar className="ml-1.25 pr-4" {...props}>
        <SidebarHeader className="px-3 space-y-3 pt-5 md:px-2 md:pt-3">
          <Image
            src={"/letter-logo.png"}
            alt={"System logo"}
            width={600}
            height={600}
            className="w-28"
          />
          <NavUser user={user} />
        </SidebarHeader>
        <SidebarContent className="px-0.5 pt-0 md:px-0 md:pt-0">
          <NavMain items={filteredNav} />
        </SidebarContent>
        <SidebarFooter className="px-0.5 pb-5 md:px-1.5 md:pb-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton className="py-4.5" asChild>
                <Button
                  onClick={() => setOpenConfirmationDialog(true)}
                  variant="ghost"
                  className="w-full justify-start"
                >
                  <LogOut /> Sair
                </Button>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <ConfirmationDialog
        open={openConfirmationDialog}
        title="Tem certeza?"
        description="Você terá que efetuar novamente login para acessar esta página."
        actionText="Sair"
        onOpenChange={setOpenConfirmationDialog}
        onConfirm={handleLogout}
        variant="destructive"
      />
    </>
  );
}
