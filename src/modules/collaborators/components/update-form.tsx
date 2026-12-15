"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { updateCollaborator } from "../actions/update-collaborator";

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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  updateCollaboratorSchema,
  UpdateCollaboratorValues,
} from "../schemas/update-collaborator";
import { useRouter } from "next/navigation";

type Props = {
  user: {
    id: string;
    name: string;
    roleId: string;
    jobRoleId: string;
    sectorId: string;
  };
  roles: { id: string; name: string }[];
  jobRoles: { id: string; name: string }[];
  sectors: { id: string; name: string }[];
  onSuccess?: () => void;
};

export function UpdateCollaboratorForm({
  user,
  roles,
  jobRoles,
  sectors,
  onSuccess,
}: Props) {
  const form = useForm<UpdateCollaboratorValues>({
    resolver: zodResolver(updateCollaboratorSchema),
    defaultValues: {
      id: user.id,
      name: user.name,
      roleId: user.roleId,
      jobRoleId: user.jobRoleId,
      sectorId: user.sectorId,
    },
  });

  const router = useRouter()

  async function onSubmit(values: UpdateCollaboratorValues) {
    const result = await updateCollaborator(values);

    if (!result?.data?.success) {
      toast.error(result?.serverError ?? result?.validationErrors?._errors?.[0] ?? "Confira os dados informados.");
      return;
    }

    toast.success("Usuário atualizado com sucesso");
    router.refresh();
    onSuccess?.();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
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

        <FormField
          control={form.control}
          name="roleId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Função</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione a função" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="mt-10">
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
                <SelectContent className="mt-10">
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
                <SelectContent className="mt-10">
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

        <Button type="submit" className="w-full">
          Salvar alterações
        </Button>
      </form>
    </Form>
  );
}
