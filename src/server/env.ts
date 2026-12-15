import { z } from "zod";

const httpUrl = z.url({ protocol: /^https?$/ });
const schema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  DATABASE_CA_CERT: z.string().optional(),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: httpUrl,
  NEXT_PUBLIC_APP_URL: httpUrl.transform(value => new URL(value).origin),
  RESEND_API_KEY: z.string().trim().min(1),
});

const result = schema.safeParse(process.env);
if (!result.success) {
  const fields = result.error.issues.map(issue => issue.path.join("."));
  throw new Error(`Configuração inválida em ${fields.join(", ")}`);
}

export const env = result.data;
