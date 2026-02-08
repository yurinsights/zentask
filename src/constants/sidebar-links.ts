import { NavItem } from "@/types/navigation";
import {
  SquareTerminal,
  Bot,
  Settings2,
  BookOpen,
} from "lucide-react";

export const navMain: NavItem[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: SquareTerminal,
    permissions: ["ticket:assign"],
  },
  {
    title: "Chamados",
    icon: Bot,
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
      {
        title: "Meus chamados",
        url: "/tickets/my-tickets",
        permissions: ["ticket:view"],
      },
    ],
  },
  {
    title: "Gestão",
    icon: Settings2,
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
    icon: BookOpen,
    permissions: ["ticket:assign"],
  },
  {
    title: "Configurações",
    url: "/settings",
    icon: Settings2,
    permissions: ["user:manage"],
  }
];
