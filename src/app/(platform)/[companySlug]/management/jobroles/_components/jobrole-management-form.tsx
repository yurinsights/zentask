"use client";

import { runMutation } from "@/utils/mutation";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { createCompanyJobRole } from "@/modules/job-roles/actions/create-company-jobrole";
import { useRouter } from "next/navigation";
import { companyPath } from "@/utils/company-path";

const formSchema = z.object({
  name: z.string().trim().min(2, "O nome do cargo deve ter ao menos 2 caracteres"),
});

interface JobRoleManagementFormProps {
  companySlug: string;
}

export const JobRoleManagementForm = ({ companySlug }: JobRoleManagementFormProps) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  });

  const router = useRouter();

  async function onSubmit(data: z.infer<typeof formSchema>) {
    const error = await runMutation(() => createCompanyJobRole(data));
    if (error) {
      toast.error(error);
      return;
    }

    toast.success("Cargo criado com sucesso!");
    router.push(companyPath(companySlug, "/management/jobroles"));
    form.reset();
  }

  return (
    <Card>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do cargo</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Líder de produção" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={form.formState.isSubmitting} className="w-full">
              {form.formState.isSubmitting && <Spinner />}
              Criar cargo
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
