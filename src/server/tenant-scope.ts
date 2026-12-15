import "server-only";
import { and, eq, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

export function inCompany(
  table: { companyId: AnyPgColumn<{ data: string }> },
  companyId: string,
  ...conditions: SQL[]
) {
  if (!companyId) throw new Error("Empresa não definida");
  return and(eq(table.companyId, companyId), ...conditions);
}
