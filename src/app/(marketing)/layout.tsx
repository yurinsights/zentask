import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

const title = "ZenTask — Gestão de chamados internos open source";
const description =
  "O ZenTask é um sistema open source para organizar chamados de TI, manutenção e suporte, definir prioridades e acompanhar o tempo de resolução.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  icons: { icon: "/icon-logo.png" },
  openGraph: { title, description, type: "website", locale: "pt_BR" },
};
export const viewport: Viewport = { themeColor: "#0c98ff" };

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return children;
}
