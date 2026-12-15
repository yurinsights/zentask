type MutationResult = {
  data?: { success?: boolean };
  serverError?: string;
  validationErrors?: unknown;
};

function validationMessage(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return;
  if ("_errors" in value && Array.isArray(value._errors)) {
    const message = value._errors.find(item => typeof item === "string" && item.trim());
    if (message) return message;
  }
  for (const child of Object.values(value)) {
    const message = validationMessage(child);
    if (message) return message;
  }
}

export function mutationError(result: MutationResult | undefined) {
  if (result?.serverError) return result.serverError;
  if (result?.validationErrors) {
    return validationMessage(result.validationErrors) ?? "Confira os dados informados.";
  }
  if (result?.data?.success !== true) return "Não foi possível confirmar a operação. Atualize a página e confira os dados.";
}

export async function runMutation(action: () => Promise<MutationResult | undefined>) {
  try {
    return mutationError(await action());
  } catch {
    return "Não foi possível confirmar a operação. Verifique sua conexão e tente novamente.";
  }
}
