"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function NewTicketActions() {
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-9 rounded-xl px-3.5 text-xs"
      onClick={() => router.back()}
    >
      <ArrowLeft className="h-3.5 w-3.5" /> Voltar
    </Button>
  );
}