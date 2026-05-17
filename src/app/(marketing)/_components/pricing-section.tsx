import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, X, Star, Zap } from "lucide-react"

const plans = [
  {
    name: "Starter",
    description: "Perfeito para pequenas equipes",
    price: "R$ 0",
    period: "/mês",
    badge: null,
    badgeVariant: null,
    features: [
      "Até 5 usuários",
      "50 chamados/mês",
      "Dashboard básico",
      "Email support",
      "Categorias personalizadas"
    ],
    limitations: [
      "Sem relatórios avançados",
      "Sem automação",
      "Sem integrações"
    ],
    highlighted: false,
    cta: "Começar Gratuitamente"
  },
  {
    name: "Professional",
    description: "Ideal para empresas em crescimento",
    price: "R$ 49",
    period: "/mês por usuário",
    badge: "Mais Popular",
    badgeVariant: "default" as const,
    features: [
      "Usuários ilimitados",
      "Chamados ilimitados",
      "Dashboard completo",
      "Relatórios detalhados",
      "Automação de fluxos",
      "Integrações com sistemas",
      "API completa",
      "Exportação de dados",
      "SLA customizável"
    ],
    limitations: [],
    highlighted: true,
    cta: "Iniciar Trial de 14 dias"
  },
  {
    name: "Enterprise",
    description: "Para grandes corporações",
    price: "Personalizado",
    period: "",
    badge: "Enterprise",
    badgeVariant: "secondary" as const,
    features: [
      "Tudo do Professional",
      "SLA dedicado",
      "Onboarding personalizado",
      "Treinamento da equipe",
      "Integrações customizadas",
      "Single Sign-On (SSO)",
      "Audit logs completos",
      "Suporte 24/7",
      "Data center dedicado",
      "Multi-empresa"
    ],
    limitations: [],
    highlighted: false,
    cta: "Falar com Vendas"
  }
]

export function PricingSection() {
  return (
    <section id="pricing" className="py-20 lg:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            <Star className="w-3 h-3 mr-2" />
            Planos para Todos os Tamanhos
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
            Escolha o Plano Ideal para sua
            <span className="text-primary"> Empresa</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Desde pequenas equipes até grandes corporações. 
            Comece grátis e cresça conosco.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <Card 
              key={index} 
              className={`relative overflow-hidden ${
                plan.highlighted 
                  ? 'border-primary shadow-xl scale-105' 
                  : 'border-border hover:shadow-lg'
              } transition-all duration-300`}
            >
              {plan.badge && (
                <div className="absolute top-0 right-0">
                  <Badge 
                    variant={plan.badgeVariant}
                    className="rounded-none rounded-bl-lg rounded-tr-lg"
                  >
                    {plan.badge}
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                <CardDescription className="text-base mt-2">
                  {plan.description}
                </CardDescription>
                <div className="mt-6">
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground ml-1">{plan.period}</span>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                  {plan.limitations.map((limitation, limitIndex) => (
                    <div key={limitIndex} className="flex items-start gap-3 opacity-60">
                      <X className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                      <span className="text-sm text-muted-foreground line-through">
                        {limitation}
                      </span>
                    </div>
                  ))}
                </div>
                
                <Button 
                  className="w-full" 
                  variant={plan.highlighted ? "default" : "outline"}
                  size="default"
                >
                  {plan.cta}
                  {plan.highlighted && <Zap className="w-4 h-4 ml-2" />}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-muted-foreground mb-4">
            Todos os planos incluem:
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <span>✓ Segurança de dados</span>
            <span>✓ Backup automático</span>
            <span>✓ Atualizações gratuitas</span>
            <span>✓ Suporte por email</span>
          </div>
        </div>
      </div>
    </section>
  )
}
