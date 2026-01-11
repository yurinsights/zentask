import { HeadingTitle } from "@/components/ui/texts";
import { Metadata } from "next";
import { JobRoleManagementForm } from "./_components/jobrole-management-form";

export const metadata: Metadata = {
  title: "Cargos",
};
export default function SectorManagementPage() {
  return (
    <div>
      <div className="space-y-1">
        <HeadingTitle>Cargos</HeadingTitle>
        <h2 className="text-md text-muted-foreground">
          Veja todos os cargos da empresa
        </h2>
      </div>
      <JobRoleManagementForm />
    </div>
  );
}
