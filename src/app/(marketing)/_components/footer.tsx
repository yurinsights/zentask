import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Mail, MapPin } from "lucide-react";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Image
              src={"/letter-logo.png"}
              alt={"System logo"}
              width={600}
              height={600}
              className="w-28"
            />
            <p className="text-sm text-muted-foreground leading-relaxed">
              A plataforma moderna para gestão de tickets que sua empresa
              precisa para escalar o atendimento ao cliente.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Produto</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Button variant="link" className="h-auto p-0">
                  Recursos
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Preços
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Integrações
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  API
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Status
                </Button>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Empresa</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Button variant="link" className="h-auto p-0">
                  Sobre nós
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Blog
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Carreiras
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Contato
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Parceiros
                </Button>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Suporte</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Button variant="link" className="h-auto p-0">
                  Documentação
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Central de Ajuda
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Comunidade
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Termos de Serviço
                </Button>
              </li>
              <li>
                <Button variant="link" className="h-auto p-0">
                  Política de Privacidade
                </Button>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <span>contato@zentask.com</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>São Paulo, Brasil</span>
            </div>
          </div>

          <div>© 2026 Zentask. Todos os direitos reservados.</div>
        </div>
      </div>
    </footer>
  );
}
