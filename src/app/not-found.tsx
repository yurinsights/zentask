import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-4 px-6">
      <p className="font-mono text-sm text-muted-foreground">ZenTask · 404</p>
      <h1 className="text-2xl font-semibold tracking-tight">Página não encontrada</h1>
      <p className="text-muted-foreground">Confira o endereço ou acesse sua conta para continuar.</p>
      <Button asChild><Link href="/authentication">Acessar minha conta</Link></Button>
    </main>
  );
}
