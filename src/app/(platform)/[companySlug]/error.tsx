"use client";

import { Button } from "@/components/ui/button";

export default function CompanyError({ reset }: { reset: () => void }) {
  return (
    <section role="alert" className="space-y-4 p-6">
      <h1 className="text-lg font-semibold">Não foi possível carregar esta página.</h1>
      <Button onClick={reset}>Tentar novamente</Button>
    </section>
  );
}
