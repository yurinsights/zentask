"use client";

import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function NewTicketActions() {
  const router = useRouter();

  return (
    <Button size="default" onClick={() => router.back()}>
      Voltar <LogOut />
    </Button>
  );
}