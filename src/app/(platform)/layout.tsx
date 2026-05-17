import type { Metadata } from "next";
import "../globals.css";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/common/sidebar/app-sidebar";
import { SiteHeader } from "@/components/common/sidebar/site-header";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { requireServerUser } from "@/helpers/server/user/require-server-user";

export const metadata: Metadata = {
   title: {
    template: "%s | ZenTask - Sistema de Chamados",
    default: "ZenTask - Sistema de Chamados",
  },
  description:
    "Sistema de chamados de manutenção com fluxo de trabalho, técnicos, histórico e dashboards.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireServerUser();
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <SidebarProvider
        style={
          {
            "--header-height": "calc(var(--spacing) * 13.5)",
            "--sidebar-width": "calc(var(--spacing) * 64)",
          } as React.CSSProperties
        }
      >
        <AppSidebar user={user} variant="inset" collapsible="icon" />
        <SidebarInset>
          <SiteHeader />
          <main className="p-5 md:p-7">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </ThemeProvider>
  );
}
