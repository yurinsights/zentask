import { Button } from "@/components/ui/button";
import { HeadingTitle } from "@/components/ui/texts";
import { Plus } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cargos",
};
export default function SectorManagementPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Cargos</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os cargos da empresa
          </h2>
        </div>
        <Button asChild size={"lg"}>
          <Link href={"/management/jobroles/create"}>
            Adicionar novo cargo <Plus />
          </Link>
        </Button>
      </div>
    </div>
  );
}
