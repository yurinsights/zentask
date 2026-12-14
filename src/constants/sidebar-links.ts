import { NavItem } from "@/types/navigation";
import {
  LayoutDashboard,
  Ticket,
  Kanban,
  Building2,
  Users,
  Briefcase,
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
        icon: Ticket,
        permissions: ["ticket:assign"],
      },
      {
        title: "Painel de chamados",
        url: "/tickets/board",
        icon: Kanban,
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
        icon: Users,
        permissions: ["user:manage"],
      },
      {
        title: "Setores",
        url: "/management/sectors",
        icon: Building2,
      },
      {
        title: "Cargos",
        url: "/management/jobroles",
        icon: Briefcase,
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
