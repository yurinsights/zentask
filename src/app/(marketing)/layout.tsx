import { Metadata } from "next"
import { ReactNode } from "react"

export const metadata: Metadata = {
  title: "Sistema de Chamados para Gestão de TI e Manutenção | Zentask",
  description: "Sistema completo de gestão de chamados internos para empresas. Centralize solicitações de TI, manutenção predial e suporte em uma plataforma intuitiva e eficiente.",
  keywords: ["chamados internos", "gestão de TI", "manutenção predial", "sistema de tickets", "suporte empresarial", "zentask"],
  openGraph: {
    title: "Zentask | Sistema de Chamados Interno para Gestão de TI e Manutenção",
    description: "Centralize e otimize a gestão de chamados da sua empresa",
    type: "website",
  },
}

export default function MarketingLayout({
  children,
}: {
  children: ReactNode
}) {
  return children
}
