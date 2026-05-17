import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Rocket, Star } from "lucide-react";

export function CtaSection() {
  return (
    <section
      id="contact"
      className="py-20 lg:py-32 bg-primary text-primary-foreground"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Badge
          variant="secondary"
          className="mb-6 bg-background text-foreground"
        >
          <Rocket className="w-3 h-3 mr-2" />
          Comece Hoje Mesmo
        </Badge>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-6">
          Otimize a Gestão de Chamados
          <br />
          da Sua Empresa com Zentask
        </h2>

        <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
          Junte-se a centenas de empresas que já centralizaram seus chamados de
          TI, manutenção e suporte em uma plataforma única e eficiente.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Button size="default" variant="secondary" className="text-base px-8">
            Começar Teste Gratuito
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button
            size="default"
            variant="outline"
            className="text-base px-8 border-primary-foreground text-primary/80 hover:bg-primary-foreground hover:text-primary"
          >
            Agendar Demonstração
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-8 justify-center items-center text-sm">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <span className="ml-2">4.9/5 satisfação garantida</span>
          </div>
          <div className="opacity-75">• Sem cartão necessário</div>
          <div className="opacity-75">• Setup em 2 minutos</div>
        </div>
      </div>
    </section>
  );
}
