import {
  BookOpen,
  Bot,
  Settings2,
  SquareTerminal,

} from "lucide-react";

export const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
};

export const navMain = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: SquareTerminal,
    roles: ["GESTOR", "AGENT", "USER"],
  },

  {
    title: "Chamados",
    url: "#",
    icon: Bot,
    roles: ["GESTOR", "AGENT", "USER"],
    items: [
      {
        title: "Todos os chamados",
        url: "/tickets",
        roles: ["GESTOR", "AGENT"],
      },
      {
        title: "Meus chamados",
        url: "/tickets/my-tickets",
        roles: ["AGENT", "USER"],
      },
      {
        title: "Novo chamado",
        url: "/tickets/new",
        roles: ["USER", "GESTOR", "AGENT"],
      },
    ],
  },

  {
    title: "Gestão",
    url: "#",
    icon: Settings2,
    roles: ["GESTOR"],
    items: [
      {
        title: "Colaboradores",
        url: "/management/collaborators",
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
    roles: ["GESTOR", "AGENT"],
  },

  {
    title: "Configurações",
    url: "#",
    icon: Settings2,
    roles: ["GESTOR"],
    items: [
      {
        title: "Empresa",
        url: "/settings/company",
        roles: ["GESTOR"],
      },
    ],
  },
];
