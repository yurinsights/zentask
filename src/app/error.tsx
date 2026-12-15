"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

export default function PageError({ reset }: { reset: () => void }) {
  const router = useRouter();
  const [pending, retry] = useTransition();

  return (
    <section role="alert" className="mx-auto flex min-h-[60vh] max-w-md flex-col items-start justify-center gap-4 px-6">
      <p className="font-semibold text-muted-foreground">ZenTask</p>
      <h1 className="text-2xl font-semibold tracking-tight">Não foi possível carregar esta página.</h1>
      <Button disabled={pending} onClick={() => retry(() => {
        router.refresh();
        reset();
      })}>
        {pending ? "Carregando…" : "Tentar novamente"}
      </Button>
    </section>
  );
}
