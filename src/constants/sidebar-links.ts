import { NavItem } from "@/types/navigation";
import {
  LayoutDashboard,
  Ticket,
  Building2,
  BarChart3,
  Settings,
} from "lucide-react";

export const navMain: NavItem[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
    permissions: ["ticket:assign"],
  },
  {
    title: "Chamados",
    icon: Ticket,
    permissions: ["ticket:view"],
    items: [
      {
        title: "Todos os chamados",
        url: "/tickets/all-tickets",
        permissions: ["ticket:assign"],
      },
      {
        title: "Painel de chamados",
        url: "/tickets/board",
        permissions: ["ticket:kanban:view"],
      },
    ],
  },
  {
    title: "Gestão",
    icon: Building2,
    permissions: ["user:manage"],
    items: [
      {
        title: "Colaboradores",
        url: "/management/collaborators",
        permissions: ["user:manage"],
      },
      {
        title: "Setores",
        url: "/management/sectors",
      },
      {
        title: "Cargos",
        url: "/management/jobroles",
      },
    ],
  },
  {
    title: "Relatórios",
    url: "/reports",
    icon: BarChart3,
    permissions: ["ticket:assign"],
  },
  {
    title: "Configurações",
    url: "/settings",
    icon: Settings,
    permissions: ["user:manage"],
  },
];
