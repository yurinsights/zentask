import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Zap, Shield } from "lucide-react";

export function HeroSection() {
  return (
    <section id="home" className="relative py-20 lg:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-background to-secondary/5" />

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          {/* <Badge variant="secondary" className="mb-6">
            <Zap className="w-3 h-3 mr-2" />
            Sistema de Chamados Interno
          </Badge> */}
          {/* <div className="flex justify-center mb-8">
            <Image
              src={"/letter-logo.png"}
              alt={"System logo"}
              width={600}
              height={600}
              className="w-40"
            />
          </div> */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            Centralize os
            <span className="text-primary"> Chamados</span> da Sua Empresa
          </h1>

          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
            Gerencie tickets de TI, manutenção e suporte em uma única
            plataforma. Otimize processos, aumente a produtividade e tenha total
            controle sobre as solicitações internas da sua equipe.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button size="default" className="text-base px-8">
              Começar Gratuitamente
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button variant="outline" size="default" className="text-base px-8">
              Ver Demonstração
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-8 justify-center items-center text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Setup em 2 minutos</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-500" />
              <span>Dados seguros no Brasil</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-500" />
              <span>Performance otimizada</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
