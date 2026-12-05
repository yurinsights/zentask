import type { Metadata } from "next";
import "../globals.css";
import { AppShell } from "@/components/common/shell/app-shell";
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
      <AppShell user={user}>{children}</AppShell>
    </ThemeProvider>
  );
}
