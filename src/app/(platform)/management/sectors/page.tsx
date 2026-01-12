import { HeadingTitle } from "@/components/ui/texts";
import { Metadata } from "next";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export const metadata: Metadata = {
  title: "Setores",
};
export default function SectorManagementPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <HeadingTitle>Setores</HeadingTitle>
          <h2 className="text-md text-muted-foreground">
            Veja todos os setores da empresa
          </h2>
        </div>{" "}
        <Button size={"lg"} asChild>
          <Link href={"/management/sectors/create"}>
            Adicionar Colaborador <Plus />
          </Link>
        </Button>
      </div>
    </div>
  );
}
