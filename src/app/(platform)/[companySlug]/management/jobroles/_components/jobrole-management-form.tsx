'use client'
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
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { createCompanyJobRole } from "@/modules/job-roles/actions/create-company-jobrole";
import { useRouter } from "next/navigation";
import { companyPath } from "@/utils/company-path";

const formSchema = z.object({
  name: z.string().min(2, "O nome do cargo deve ter ao menos 2 caracteres"),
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
    try {
      const result = await createCompanyJobRole(data);
      if (!result || result.serverError || result.validationErrors) {
        toast.error(result?.serverError ?? result?.validationErrors?._errors?.[0] ?? "Confira o nome informado.");
        return;
      }
      toast.success("Cargo criado com sucesso!");
      router.push(companyPath(companySlug, "/management/jobroles"));
      form.reset();
    } catch (error) {
      toast.error(
        "Erro ao criar cargo",
        error instanceof Error
          ? { description: error.message }
          : undefined
      );
    }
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

            <Button type="submit" className="w-full">
              Criar setor
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
