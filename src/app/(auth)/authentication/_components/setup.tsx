"use client";

import { useState, useTransition } from "react";
import { setup } from "@/modules/auth/actions/setup";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

const fields = [
  ["company", "Nome da empresa", "text", "organization"],
  ["name", "Seu nome", "text", "name"],
  ["email", "E-mail", "email", "email"],
  ["password", "Senha", "password", "new-password"],
  ["confirm", "Confirme a senha", "password", "new-password"],
] as const;

export function SetupForm() {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Crie sua conta no ZenTask</CardTitle>
        <CardDescription>Você será o administrador da empresa neste computador.</CardDescription>
      </CardHeader>
      <CardContent>
        <form method="post" className="grid gap-5" onSubmit={event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setError("");
          start(async () => {
            try {
              setError(await setup(data));
            } catch {
              setError("Não foi possível confirmar o cadastro. Atualize a página e tente novamente.");
            }
          });
        }}>
          {fields.map(([name, label, type, autoComplete]) => (
            <div key={name} className="grid gap-2">
              <Label htmlFor={name}>{label}</Label>
              <Input id={name} name={name} type={type} autoComplete={autoComplete}
                required minLength={type === "password" ? 8 : 2}
                maxLength={type === "password" ? 128 : type === "email" ? 254 : 100}
                readOnly={pending} />
              {name === "password" && <p className="text-muted-foreground text-sm">Use pelo menos 8 caracteres.</p>}
            </div>
          ))}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={pending}>
            {pending && <Spinner />}
            {pending ? "Criando conta…" : "Criar conta"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
