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
import { createCollaborator } from "@/modules/collaborators/actions/create-collaborator";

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
  invitationsEnabled: boolean;
  roles: { id: string; name: string }[];
  jobRoles: { id: string; name: string }[];
  sectors: { id: string; name: string }[];
  companySlug: string;
};

export function InviteCollaboratorForm({
  invitationsEnabled,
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
  const [invite, setInvite] = useState(false);
  const [password, setPassword] = useState("");

  const [pending, setPending] = useState<{ id: string; message: string } | null>(null);

  async function onSubmit(values: InviteCollaboratorValues) {
    try {
      if (invite) {
        const result = await inviteCollaborator({ ...values, replaceId: pending?.id });
        if (result?.data?.replaceId && result.data.message) {
          setPending({ id: result.data.replaceId, message: result.data.message });
          return;
        }
        const error = mutationError(result);
        if (error) return void toast.error(error);
      } else {
        const error = mutationError(await createCollaborator({ ...values, password }));
        if (error) return void toast.error(error);
        setPassword("");
      }
      toast.success(invite ? "Convite enviado com sucesso!" : "Colaborador cadastrado. A senha será trocada no primeiro acesso.");
      router.push(companyPath(companySlug, "/management/collaborators"));
      form.reset();
    } catch {
      toast.error("Não foi possível confirmar a operação. Confira os dados antes de tentar novamente.");
    }
  }

  return (
    <Card className="w-full">
      <Form {...form}>
        <form method="post" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <CardContent className="grid gap-4">
            {invitationsEnabled && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={invite} disabled={form.formState.isSubmitting}
                  onChange={event => { setInvite(event.target.checked); setPassword(""); setPending(null); }} />
                Enviar convite por e-mail para o colaborador definir a senha
              </label>
            )}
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
            {!invite && (
              <label className="grid gap-2 text-sm">
                Senha provisória
                <Input type="password" autoComplete="new-password" required minLength={8} maxLength={128}
                  value={password} onChange={event => setPassword(event.target.value)} />
                <span className="text-muted-foreground">Use no mínimo 8 caracteres. Compartilhe a senha em particular. O colaborador deverá trocá-la ao entrar.</span>
              </label>
            )}
            {pending && (
              <p role="alert" className="text-sm text-muted-foreground">
                {pending.message} Reenviar usa os dados deste formulário e invalida
                o link anterior. Aguarde um minuto entre envios.
              </p>
            )}
            <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
              {form.formState.isSubmitting && <Spinner />}
              {form.formState.isSubmitting ? "Salvando…" : !invite ? "Cadastrar colaborador" : pending ? "Reenviar convite" : "Enviar convite"}
            </Button>
          </CardContent>
        </form>
      </Form>
    </Card>
  );
}
