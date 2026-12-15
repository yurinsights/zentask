// Never serialize request input, database errors or provider responses.
export function logFailure(action: string, error: unknown, companyId?: string) {
  console.error(JSON.stringify({
    level: "error",
    action,
    companyId,
    type: error instanceof Error ? error.name : "UnknownError",
  }));
}
