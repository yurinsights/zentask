"use client";

import { mutationError } from "@/utils/mutation";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  InviteCollaboratorValues,
  inviteCollaboratorSchema,
} from "@/modules/collaborators/schemas/invite-collaborator";
import { inviteCollaborator } from "@/modules/collaborators/actions/invite-collaborator";

import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { companyPath } from "@/utils/company-path";

type Props = {
  roles: { id: string; name: string }[];
  jobRoles: { id: string; name: string }[];
  sectors: { id: string; name: string }[];
  companySlug: string;
};

export function InviteCollaboratorForm({
  roles,
  jobRoles,
  sectors,
  companySlug,
}: Props) {
  const form = useForm<InviteCollaboratorValues>({
    resolver: zodResolver(inviteCollaboratorSchema),
    defaultValues: {
      name: "",
      email: "",
      roleId: "",
      jobRoleId: "",
    },
  });

  const router = useRouter();

  const [pending, setPending] = useState<{ id: string; message: string } | null>(null);

  async function onSubmit(values: InviteCollaboratorValues) {
    try {
      const result = await inviteCollaborator({ ...values, replaceId: pending?.id });
      if (result?.data?.replaceId && result.data.message) {
        setPending({ id: result.data.replaceId, message: result.data.message });
        return;
      }

      const error = mutationError(result);
      if (error) {
        toast.error(error);
        return;
      }

      toast.success("Convite enviado com sucesso!");
      router.push(companyPath(companySlug, "/management/collaborators"));
      form.reset();
    } catch {
      toast.error("Não foi possível confirmar o envio. Confira o convite antes de tentar novamente.");
    }
  }

  return (
    <Card className="w-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <CardContent className="grid gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do colaborador" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="email@empresa.com" {...field} onChange={(event) => {
                      setPending(null);
                      field.onChange(event);
                    }} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sectorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Setor</FormLabel>

                  <Select value={field.value || "__none"} onValueChange={(id) => field.onChange(id === "__none" ? "" : id)}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione o setor" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent position="popper" sideOffset={4}>
                      <SelectItem value="__none">Sem setor</SelectItem>
                      {sectors.map((sector) => (
                        <SelectItem key={sector.id} value={sector.id}>
                          {sector.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="roleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Função</FormLabel>

                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione uma função" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent position="popper" sideOffset={4}>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="jobRoleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cargo</FormLabel>

                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione o cargo" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {jobRoles.map((job) => (
                        <SelectItem key={job.id} value={job.id}>
                          {job.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />
            {pending && (
              <p role="alert" className="text-sm text-muted-foreground">
                {pending.message} Reenviar usa os dados deste formulário e invalida
                o link anterior. Aguarde um minuto entre envios.
              </p>
            )}
            <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
              {form.formState.isSubmitting && <Spinner />}
              {form.formState.isSubmitting ? "Enviando…" : pending ? "Reenviar convite" : "Enviar convite"}
            </Button>
          </CardContent>
        </form>
      </Form>
    </Card>
  );
}
