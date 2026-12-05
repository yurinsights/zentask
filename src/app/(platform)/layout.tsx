import type { Metadata } from "next";
import { Suspense } from "react";
import "../globals.css";
import { AppShell } from "@/components/common/shell/app-shell";
import { Fallback } from "@/components/common/fallback";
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

async function AuthenticatedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireServerUser();
  return <AppShell user={user}>{children}</AppShell>;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <Suspense fallback={<Fallback />}>
        <AuthenticatedShell>{children}</AuthenticatedShell>
      </Suspense>
    </ThemeProvider>
  );
}
