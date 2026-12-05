"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Building2, LogOut, Moon, Settings, Sun } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmationDialog } from "@/components/common/confirmation-dialog";
import { authClient } from "@/lib/auth-client";
import type { ServerUser } from "@/types/server-user";
import { companyPath } from "@/utils/company-path";

interface UserMenuProps {
  user: ServerUser;
}

export function UserMenu({ user }: UserMenuProps) {
  const { setTheme } = useTheme();
  const [openLogoutDialog, setOpenLogoutDialog] = React.useState(false);

  const initials = React.useMemo(
    () =>
      user.name
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase(),
    [user.name],
  );

  const canManage = user.permissions.includes("user:manage");

  const handleLogout = async () => {
    await authClient.signOut();
    toast.success("Deslogado com sucesso");
    window.location.href = "/authentication";
  };

  const handleToggleTheme = () => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Menu da conta"
            className="relative flex h-8 w-8 items-center justify-center rounded-full ring-1 ring-border/70 transition-[box-shadow,transform] duration-150 hover:ring-foreground/30 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.image} alt={user.name} />
              <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={8}
          className="w-64 border-border/70 p-1.5"
        >
          <DropdownMenuLabel className="p-2 font-normal">
            <div className="flex flex-col gap-1">
              <span className="truncate text-sm font-medium text-foreground">
                {user.name}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <Badge
                  variant="secondary"
                  className="h-5 gap-1 rounded-md px-1.5 text-[11px] font-normal"
                >
                  <Building2 className="h-3 w-3 text-muted-foreground" />
                  <span className="max-w-28 truncate">{user.company.name}</span>
                </Badge>
                {user.sector?.name && (
                  <Badge
                    variant="outline"
                    className="h-5 rounded-md border-border/70 px-1.5 text-[11px] font-normal text-muted-foreground"
                  >
                    {user.sector.name}
                  </Badge>
                )}
              </div>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            {canManage && (
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link href={companyPath(user.company.slug, "/settings")}>
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  Configurações
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onClick={handleToggleTheme}
              className="cursor-pointer"
            >
              <span className="relative flex h-4 w-4 items-center justify-center text-muted-foreground">
                <Sun className="h-4 w-4 scale-100 dark:scale-0" />
                <Moon className="absolute h-4 w-4 scale-0 dark:scale-100" />
              </span>
              Alternar tema
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => setOpenLogoutDialog(true)}
            variant="destructive"
            className="cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sair da conta
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmationDialog
        open={openLogoutDialog}
        title="Tem certeza?"
        description="Você terá que efetuar novamente login para acessar esta página."
        actionText="Sair"
        onOpenChange={setOpenLogoutDialog}
        onConfirm={handleLogout}
        variant="destructive"
      />
    </>
  );
}
