"use server";

import { z } from "zod";
import { createWorkspace } from "@/db/create-workspace";
import { signIn } from "./sign-in";

const schema = z.object({
  company: z.string().trim().min(2).max(100),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(8).max(128),
  confirm: z.string(),
});

export async function setup(data: FormData) {
  const result = schema.safeParse(Object.fromEntries(data));
  if (!result.success) return "Confira os nomes, o e-mail e o tamanho da senha.";
  const { company, name, email, password, confirm } = result.data;
  if (password !== confirm) return "As senhas não coincidem.";

  const slug = company.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "empresa";
  const created = await createWorkspace({ company, name, email, password, slug }, "setup");
  if (!created) return "O cadastro inicial está fechado. Atualize a página para entrar.";
  await signIn(email, password);
  return "Conta criada. Atualize a página para entrar com seu e-mail e senha.";
}
