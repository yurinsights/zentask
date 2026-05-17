import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Ticket, 
  Users, 
  BarChart3, 
  Bell, 
  Zap, 
  Shield,
  Clock,
  MessageSquare,
  TrendingUp,
  Monitor,
  Wrench,
  Settings
} from "lucide-react"

const features = [
  {
    icon: Ticket,
    title: "Chamados de TI",
    description: "Gerencie solicitações de suporte técnico, problemas de hardware e software de forma organizada.",
    badge: "Essencial",
    badgeVariant: "default" as const
  },
  {
    icon: Wrench,
    title: "Manutenção Predial",
    description: "Controle solicitações de manutenção, reparos e serviços prediais com acompanhamento completo.",
    badge: "Popular",
    badgeVariant: "secondary" as const
  },
  {
    icon: Monitor,
    title: "Suporte a Sistemas",
    description: "Centralize chamados sobre sistemas internos, ERPs e aplicações corporativas.",
    badge: "Essencial",
    badgeVariant: "default" as const
  },
  {
    icon: Users,
    title: "Gestão de Equipes",
    description: "Distribua chamados entre equipes especializadas e acompanhe a performance de cada time.",
    badge: "Pro",
    badgeVariant: "outline" as const
  },
  {
    icon: BarChart3,
    title: "Relatórios Detalhados",
    description: "Análise completa de tempo de resposta, volume de chamados e eficiência das equipes.",
    badge: "Pro",
    badgeVariant: "outline" as const
  },
  {
    icon: Zap,
    title: "Automação de Fluxos",
    description: "Crie regras automáticas para categorizar, priorizar e distribuir chamados.",
    badge: "Pro",
    badgeVariant: "outline" as const
  }
]

const stats = [
  { icon: Clock, label: "Tempo Médio de Resolução", value: "4.2h", improvement: "-35%" },
  { icon: MessageSquare, label: "Chamados Processados/mês", value: "2.5K+", improvement: "+200%" },
  { icon: TrendingUp, label: "Eficiência Operacional", value: "88%", improvement: "+30%" }
]

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 lg:py-32 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
            Tudo que sua Empresa Precisa para
            <span className="text-primary"> Gerenciar Chamados</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Sistema completo para TI, manutenção e suporte interno. 
            Controle total sobre todas as solicitações da sua empresa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className="relative overflow-hidden hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <Badge variant={feature.badgeVariant}>{feature.badge}</Badge>
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-card rounded-2xl p-8 border">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold mb-2">Resultados Comprovados</h3>
            <p className="text-muted-foreground">
              Empresas que usam Zentask otimizam suas operações internas
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground mb-2">{stat.label}</div>
                <div className="text-sm font-medium text-green-600">{stat.improvement}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
