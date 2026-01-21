import { PermissionKey } from "./permissions";

export const ROLES = {
  ADMIN: [
    "ticket:create",
    "ticket:view",
    "ticket:kanban:view",
    "ticket:edit",
    "ticket:assign",
    "ticket:close",
    "user:manage",
  ],

  TECHNICIAN: [
    "ticket:create",
    "ticket:view",
    "ticket:kanban:view",
    "ticket:edit",
    "ticket:assign",
  ],

  USER: ["ticket:create", "ticket:view"],
} satisfies Record<string, PermissionKey[]>;
