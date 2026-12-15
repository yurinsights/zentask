import "server-only";
import { createSafeActionClient } from "next-safe-action";
import { getServerUser } from "@/modules/auth/queries/get-server-user";
import type { PermissionKey } from "@/types/permissions";
import { DomainError } from "./errors";
import { logFailure } from "./logger";

export const publicActionClient = createSafeActionClient({
  handleServerError(error) {
    if (error instanceof DomainError) return error.message;
    logFailure("server-action", error);
    return "Não foi possível concluir a operação. Tente novamente.";
  },
});

export const authActionClient = publicActionClient.use(async ({ next }) => {
  const user = await getServerUser();
  if (!user) throw new DomainError("UNAUTHORIZED", "Acesso indisponível. Entre novamente.");
  return next({ ctx: { user, companyId: user.companyId } });
});

export function permissionActionClient(permission: PermissionKey) {
  return authActionClient.use(async ({ ctx, next }) => {
    if (!ctx.user.permissions.includes(permission)) {
      throw new DomainError("FORBIDDEN", "Você não tem permissão para esta ação.");
    }
    return next();
  });
}
