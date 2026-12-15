---
name: ui-color-system
description: Projetar, auditar e refatorar sistemas de cores em interfaces web e mobile (UI/UX). Use ao criar novas telas do zero, gerar escalas cromáticas e tokens semânticos, corrigir paletas cansativas ou inconsistentes ("carnaval de cores"), implementar dark mode real, projetar estados interativos ou auditar contraste e acessibilidade (WCAG).
---

# UI Color System — Diretrizes e Auditoria de Cores

Use esta skill para eliminar escolhas arbitrárias de cor ("paleta no chute") e construir interfaces legíveis, hierárquicas e consistentes em tema claro e escuro.

> Princípio central: cor boa não é a mais bonita isolada no seletor — é a que funciona em sistema, com hierarquia clara e conforto visual contínuo.

---

## 1. Diagnóstico Rápido (Sinais de Falha)

Antes de editar ou aprovar uma tela, verifique se há sinais de paleta improvisada. **3 ou mais ocorrências reprovam a interface:**

- [ ] 5 ou mais cores fortes competindo na mesma tela.
- [ ] Gradientes vibrantes (roxo/azul/rosa) aplicados de forma generalizada.
- [ ] Texto cinza claro sobre fundo claro, ilegível no celular ou sob luz solar.
- [ ] Múltiplos tons soltos da mesma cor sem escala definida.
- [ ] Cor de marca usada simultaneamente em botão, título, ícone decorativo e enfeite.
- [ ] Estado de erro comunicado apenas por borda vermelha (sem ícone nem mensagem).
- [ ] Dark mode feito por inversão direta (preto puro `#000000` e cores neon estourando).
- [ ] Sombras em preto puro (`rgba(0,0,0,...)`) sobre fundos coloridos ou tingidos.
- [ ] Cinza neutro puro (`R=G=B`) ao lado de cor de marca forte, gerando aspecto "sujo".
- [ ] Cores avaliadas isoladamente, sem validação no contexto real dos componentes.

---

## 2. As 10 Regras Obrigatórias

### Regra 1 — Controle de Saturação ("Suavize quase tudo")
- Mantenha saturação cheia em **um único foco**: a ação principal (e, no máximo, um pequeno destaque).
- Desature todo o restante: fundos em neutro ou tom claríssimo da marca (`50–100`), títulos em quase-preto, ícones decorativos em neutro.
- **Heurística de área:** se uma cor ocupa mais de **~10% da tela**, ela precisa estar dessaturada.
- **Teste:** afaste-se e semicerre os olhos (*squint test*). Se 3 ou mais elementos saltarem ao mesmo tempo, há excesso de saturação.
- **Armadilha:** não lave a interface inteira a ponto de o botão principal perder destaque.

### Regra 2 — Teste do Preto e Branco (Hierarquia antes da cor)
- Cor é a **última camada** da hierarquia, nunca a primeira.
- Converta a tela para escala de cinza e verifique em 3 segundos: qual é o título, qual é a ação principal e qual é o texto de apoio?
- Corrija qualquer ambiguidade usando apenas **tamanho, peso tipográfico, contraste claro/escuro e espaçamento**. Só reintroduza cor após o P&B funcionar.

### Regra 3 — Uma Cor de Marca, Base Neutra (~90%)
- Defina **uma única cor de marca** para a interface funcional. Cores extras da identidade ficam restritas a ilustrações e marketing.
- Construa uma base neutra (~90% da tela): fundo, superfície elevada, borda, texto primário (quase-preto) e texto secundário (com contraste válido).
- **Cores semânticas são exceção funcional, nunca decoração:**
  - Vermelho = erro / ação destrutiva
  - Verde = sucesso
  - Amarelo / Laranja = aviso

### Regra 4 — Proporção 60-30-10
- **~60% Dominante:** fundo e áreas amplas (neutro).
- **~30% Secundária:** cards, sidebars, bolhas e blocos de apoio (um passo acima/abaixo do fundo ou tom suave).
- **~10% Destaque:** CTA principal, link chave ou métrica prioritária (cor de marca).
- **Regra operacional:** quando a tela parecer chapada ou bagunçada, ajuste **quantidade e área** antes de trocar o hex da cor.

### Regra 5 — Escalas Fixas (`50` a `900`) — Zero Tons Inventados
- Gere 4 escalas que cobrem todo o produto:
  1. Marca (`50` a `900`)
  2. Neutros tingidos (`50` a `900`)
  3. Semânticas curtas: erro, sucesso e aviso
- **Mapeamento padrão da escala:**
  - `50`: fundo tingido sutil
  - `100`: destaque suave / badge
  - `200`: bordas
  - `400`: ícones secundários / placeholders
  - `600`: botão principal / links
  - `700`: hover
  - `800`: pressionado (`active`)
  - `900`: texto sobre fundo claro tingido
- **Regra rígida:** nenhum tom fora da escala pode entrar em componentes. Se faltar um passo intermediário com frequência, ajuste a escala — não crie exceção.
- Ajuste opticamente (não apenas por fórmula matemática), conferindo os degraus em escala de cinza.

### Regra 6 — Tokens Semânticos por Função
- Crie uma camada semântica (~12 tokens base) apontando para passos das escalas. **Proíba hex solto e nomes literais de cor** (ex.: `#0064E0`, `bg-white`, `blue-600`, `gray-500`) dentro de componentes.
- **Conjunto mínimo obrigatório:**

| Token | Função |
| --- | --- |
| `--bg` (`fundo`) | Fundo principal da página |
| `--bg-elevated` (`fundo-elevado`) | Cards, modais, popovers |
| `--bg-subtle` (`fundo-suave`) | Áreas de apoio, badges neutros, hover sutil |
| `--border` (`borda`) | Divisórias e contornos padrão |
| `--text-primary` (`texto-primario`) | Títulos e texto principal |
| `--text-secondary` (`texto-secundario`) | Subtítulos, metadados, texto de apoio |
| `--text-on-brand` (`texto-sobre-marca`) | Texto/ícone sobre preenchimento da cor de marca |
| `--brand` (`marca`) | Ação principal, links, foco |
| `--brand-hover` (`marca-hover`) | Estado hover da ação principal |
| `--error` (`erro`) | Erro e ações destrutivas |
| `--success` (`sucesso`) | Confirmação e sucesso |
| `--warning` (`aviso`) | Alertas e atenção |

- Alternar tema claro/escuro ou fazer rebrand deve exigir **apenas** remapear os tokens, sem tocar em nenhum componente.
- **Armadilha:** evite inflar o sistema com dezenas de tokens; só crie um novo quando um uso real não couber nos existentes.

### Regra 7 — Uma Cor Só para o Clicável
- Em interfaces funcionais, reserve a cor de marca (`--brand`) exclusivamente para elementos interativos: botão principal, link, item selecionado e foco.
- Rebaixe tudo que não é clicável para neutro: títulos (`--text-primary`), ícones decorativos (neutro), badges informativos (`--bg-subtle` + texto neutro).
- Ações secundárias usam contorno neutro ou fundo suave — **nunca uma segunda cor de destaque**.
- **Teste:** ocultando os textos e olhando apenas para as cores, deve ser óbvio o que é clicável.

### Regra 8 — Estados Completos e Dark Mode Real
- **Todos os botões e inputs devem ter 5 estados derivados da escala:**
  - `default` (`600` no CTA; borda neutra no input)
  - `hover` (`700`)
  - `active` / pressionado (`800`)
  - `focus-visible` (anel visível de `2px` com offset na cor de marca — nunca remova o outline sem substituto acessível)
  - `disabled` (fundo neutro claro, texto apagado, sem sombra — deve parecer inativo, não apenas `opacity` reduzida)
- **Dark mode nunca é inversão automática:**
  - Fundo em cinza muito escuro (ex.: na faixa de `#121417`), **nunca preto puro** `#000000`.
  - Superfícies elevadas (cards/modais) ficam **um passo mais claras** que o fundo para criar profundidade.
  - Texto primário em quase-branco (evita vibração de `#FFFFFF` sobre `#000000`).
  - Cor de marca **1 a 2 passos mais clara e menos saturada** para não vibrar sobre fundo escuro.

### Regra 9 — Contraste Verificado (WCAG) e Redundância Visual
- **Mínimos obrigatórios:**
  - Texto de leitura: **≥ 4,5:1** contra o fundo.
  - Texto grande (`≥ 24px` regular ou `≥ 18px` bold) e elementos de UI (bordas de input, ícones funcionais): **≥ 3:1**.
  - Evite `#000000` sobre `#FFFFFF` em textos longos; prefira quase-preto mantendo folga acima de `4,5:1`.
- **Nunca comunique estado apenas com cor:**
  - Erro = borda vermelha + ícone + mensagem curta.
  - Sucesso = verde + ícone + rótulo.
  - Status/gráficos = cor + texto direto, ícone ou padrão visual.

### Regra 10 — Refinamento Óptico (Neutros e Sombras Tingidas)
- **Neutros tingidos:** misture **4% a 10%** do matiz da cor de marca nos passos médios da escala de cinza (marca fria → cinza frio; marca quente → cinza quente). Se o cinza parecer claramente colorido à primeira vista, reduza o tingimento.
- **Sombras tingidas:** substitua sombras em preto puro por uma versão escura e dessaturada da cor do fundo/ambiente com baixa opacidade.
- **Luminosidade percebida:** cores quentes (amarelo/laranja) parecem mais claras que cores frias (azul) no mesmo valor numérico; confira a escala em P&B para garantir degraus uniformes.
- **Julgamento em contexto:** nunca aprove uma cor isolada; avalie sempre dentro do componente real, em claro e escuro.

---

## 3. Modos de Operação

### Modo A — Criar Tela Nova do Zero
Antes de escrever o código, defina e respeite:
1. **Produto** (1 frase) + **Cor de marca única** (hex) + **Modo** (`claro`, `escuro` ou `ambos`).
2. Gere primeiro as escalas (`50–900`) e os tokens semânticos CSS (Regras 5, 6 e 10).
3. Construa a tela seguindo as Regras 1 a 9 sem nenhum hex literal nos componentes.
4. Execute o **Gate de Verificação Final** (Seção 4).

### Modo B — Auditoria Rápida de Alto Impacto (Caminho 80/20)
Quando o usuário pedir melhoria rápida em uma tela existente, priorize nesta ordem:
1. **Regra 1 (Saturação):** liste cada elemento saturado, área aproximada e mantenha saturação cheia só no CTA principal.
2. **Regra 2 (Teste P&B):** audite hierarquia em escala de cinza e corrija via tamanho, peso, contraste e espaço.
3. **Regra 9 (Contraste + Redundância):** meça todos os textos/controles (mín. `4,5:1` / `3:1`) e adicione ícone/texto onde só havia cor.

### Modo C — Auditoria Completa ou Pontual
Quando o usuário enviar print ou código para revisão completa (ou pedir uma regra específica de 1 a 10):
- Aplique as correções **sem alterar layout, copy ou espaçamento** (exceto quando necessário na Regra 2 para corrigir hierarquia).
- Não troque a cor de marca sem justificativa explícita — priorize proporção (Regra 4), dessaturação (Regra 1) e escala (Regra 5).
- Entregue o comparativo estruturado (antes/depois + tabela de contraste).

### Modo D — Gerar Sistema de Cores e Refatorar Código
Dado um hex de marca e arquivos de estilo/componentes:
1. Gere escalas `50–900` (marca, neutros tingidos, erro, sucesso, aviso) como CSS custom properties.
2. Mapeie os tokens semânticos para tema claro e escuro.
3. Substitua cada hex/cor literal nos componentes pelo token correspondente, listando todas as trocas.
4. Confirme que a alternância de tema não exige alterações em componentes.

---

## 4. Gate de Verificação Final (Obrigatório)

Antes de concluir qualquer criação ou refatoração de UI, execute e reporte:

1. **Inspeção visual (quando houver browser/preview disponível):**
   - Valide em **desktop (`1440px`)** e **mobile (`390px`)**, no tema **claro** e no **escuro** (se aplicável).
   - Gere ou avalie a versão em **preto e branco** e confirme se título, CTA principal e texto secundário seguem claros.
2. **Revisão contra os 10 Sinais de Falha:** liste o que ainda soa improvisado e corrija antes de encerrar.
3. **Tabela de Contraste (obrigatória):**

| Elemento | Cor do texto/UI | Cor do fundo | Razão | Status (≥4,5:1 / ≥3:1) |
| --- | --- | --- | --- | --- |
| Exemplo | `#...` | `#...` | `X.X:1` | Aprovado / Reprovado |

4. **Resumo Antes / Depois (em auditorias e refatorações):**

| Elemento | Antes | Depois (Token / Hex) | Regra aplicada |
| --- | --- | --- | --- |
| Exemplo | `#...` | `var(--...)` (`#...`) | Regra X |
