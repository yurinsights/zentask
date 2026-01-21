export const PERMISSIONS = [
  "ticket:create",
  "ticket:view",
  "ticket:edit",
  "ticket:assign",
  "ticket:close",
  "ticket:kanban:view", 
  
  "user:manage",

] as const;

export type PermissionKey = (typeof PERMISSIONS)[number];
