"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { signIn } from "@/modules/auth/actions/sign-in";
import { Spinner } from "@/components/ui/spinner";

const formSchema = z.object({
  email: z.email("Insira um e-mail válido"),
  password: z.string().min(6, "Senha inválida"),
});

type FormValues = z.infer<typeof formSchema>;
export function SignInForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [firstAccess, setFirstAccess] = useState(false);
  const [next, setNext] = useState("");
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    try {
      const result = await signIn(values.email, values.password, firstAccess ? next : undefined);
      if (!result.ok) {
        if (result.error === "FIRST_ACCESS") {
          setFirstAccess(true);
          return;
        }
        if (result.error === "NEW_PASSWORD") {
          toast.error("Escolha uma senha diferente da provisória, com 8 a 128 caracteres.");
          return;
        }
        setFirstAccess(false);
        setNext("");
        toast.error(
          result.error === "ACCOUNT_INACTIVE"
            ? "O acesso à conta ou empresa está suspenso"
            : "E-mail ou senha inválidos",
        );
      }
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>{firstAccess ? "Defina sua senha pessoal" : "Entrar"}</CardTitle>
        </CardHeader>

        <Form {...form}>
          <form method="post" onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <CardContent className="grid gap-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input readOnly={firstAccess} placeholder="Digite seu e-mail" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{firstAccess ? "Senha provisória" : "Senha"}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite sua senha"
                        readOnly={firstAccess}
                        type="password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {firstAccess && (
                <label className="grid gap-2 text-sm">
                  Nova senha (mínimo de 8 caracteres)
                  <Input type="password" autoComplete="new-password" required minLength={8} maxLength={128}
                    value={next} onChange={event => setNext(event.target.value)} />
                </label>
              )}
            </CardContent>
            <CardFooter className="flex-col gap-2">
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading && <Spinner />}{" "}
                {firstAccess ? "Salvar senha e entrar" : "Entrar"}
              </Button>
              {firstAccess && <Button type="button" variant="ghost" disabled={isLoading}
                onClick={() => { setFirstAccess(false); setNext(""); form.reset(); }}>Voltar</Button>}
            </CardFooter>
          </form>
        </Form>
      </Card>
    </>
  );
}
