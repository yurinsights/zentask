"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { acceptInviteSchema } from "@/modules/collaborators/schemas/accept-invite";

import { acceptInvite } from "@/modules/collaborators/actions/accept-invite";

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { z } from "zod";
import { useRouter } from "next/navigation";

const acceptInviteFormSchema = acceptInviteSchema
  .extend({
    passwordConfirmation: z.string().min(8),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "As senhas não conferem",
    path: ["passwordConfirmation"],
  });

type AcceptInviteFormValues = z.infer<
  typeof acceptInviteFormSchema
>;
export function AcceptInviteForm({
  token,
  email,
}: {
  token: string;
  email: string;
}) {
  const form = useForm<AcceptInviteFormValues>({
    resolver: zodResolver(acceptInviteFormSchema),
    defaultValues: {
      token,
      name: "",
      password: "",
      passwordConfirmation: "",
    },
  });

  const router = useRouter();

  async function onSubmit(values: AcceptInviteFormValues) {
    try {
      const result = await acceptInvite({
        token: values.token,
        name: values.name,
        password: values.password,
      });

      if (!result?.data?.success) {
        toast.error(result?.serverError ?? "Erro ao aceitar convite");
        return;
      }

      toast.success("Conta criada com sucesso!");
      router.replace("/authentication");
      form.reset();
    } catch (err) {
      toast.error("Erro ao aceitar convite", err instanceof Error ? { description: err.message } : undefined);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <FormField
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormItem>
          <FormLabel>Email</FormLabel>
          <FormControl>
            <Input value={email} disabled />
          </FormControl>
        </FormItem>

        <FormField
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Senha</FormLabel>
              <FormControl>
                <Input type="password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          name="passwordConfirmation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirmar senha</FormLabel>
              <FormControl>
                <Input type="password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full">
          Criar conta
        </Button>
      </form>
    </Form>
  );
}
