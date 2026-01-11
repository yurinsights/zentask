import { HeadingTitle } from "@/components/ui/texts";
import { SectorManagementForm } from "./_components/sector-management-form";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Setores",
};
export default function SectorManagementPage() {
  return (
    <div>
      <div className="space-y-1">
        <HeadingTitle>Setores</HeadingTitle>
        <h2 className="text-md text-muted-foreground">
          Veja todos os setores da empresa
        </h2>
      </div>
      <SectorManagementForm />
    </div>
  );
}
