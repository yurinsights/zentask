---
name: anti-ai-slop-ui
description: Projetar, auditar e refatorar interfaces web e mobile para eliminar estética genérica de IA ("AI slop"). Use ao criar landing pages, dashboards ou telas de produto do zero, quando uma interface parecer template genérico, ou para aplicar regras rígidas de direção visual, tipografia, grid de 8px, hierarquia de CTAs, microcopy concreta, layout assimétrico e estados completos (empty, error, loading).
---

# Anti AI Slop UI — Direção Visual e 12 Ajustes de Interface

Use esta skill para impedir o visual médio/genérico gerado por padrão em interfaces construídas com IA e produzir telas com direção clara, ritmo visual e acabamento de produto real.

> Princípio central: sem direção, escala e restrições explícitas, a interface converge para o clichê visual (roxo + 3 cards iguais + copy vaga). Defina as regras antes de escrever código e valide o resultado visualmente no final.

---

## 1. Diagnóstico Rápido — Os 10 Sinais de "Cara de IA"

Antes de aprovar ou editar uma tela, audite os sinais abaixo. **3 ou mais ocorrências reprovam a interface:**

- [ ] Gradiente roxo, azul ou rosa no fundo do hero.
- [ ] Três cards idênticos lado a lado (mesmo ícone, mesmo tamanho e mesma sombra).
- [ ] Emoji em título ou botão (ex.: `"Comece agora 🚀"`).
- [ ] Botão excessivamente arredondado (pílula) com sombra colorida.
- [ ] Copy genérica no hero (`"Transforme sua ideia em realidade"`, `"Leve seu negócio para o próximo nível"`, `"Revolucione"`).
- [ ] Glassmorphism generalizado (vidro fosco com borda clara em toda a tela).
- [ ] Ícone de brilho (`✨`) usado como marcação genérica de IA.
- [ ] Tudo centralizado, sem tensão visual nem ritmo assimétrico.
- [ ] Fonte padrão genérica (ex.: Inter em tudo) sem contraste de personalidade/peso entre título e corpo.
- [ ] Selo `"Powered by AI"` posicionado acima do título.

---

## 2. Briefing Obrigatório Antes de Codar (Tela Nova)

Antes de gerar qualquer código de interface, estabeleça (ou extraia do contexto do projeto):

```text
PRODUTO: [o que o produto faz, em uma frase concreta]
PÚBLICO: [quem usa]
DIREÇÃO VISUAL: [ex.: editorial minimalista | corporativo sério | brutalista | técnico limpo]
REFERÊNCIA: [site, design system ou print de referência, se houver]
TIPOGRAFIA: [fonte de título] + [fonte de texto] (máx. 2 famílias)
COR DE DESTAQUE: [1 cor única]
```

Se o usuário não informou direção visual ou referência, proponha explicitamente uma direção coerente com o domínio antes de cair em padrões genéricos.

---

## 3. Os 12 Ajustes Obrigatórios

### 1. Direção Visual Explícita
- Defina o estilo visual em uma linha antes de estruturar a tela (editorial, minimalista, brutalista, corporativo sério, etc.).
- Mantenha todas as decisões de layout, superfície e tipografia coerentes com essa direção única.

### 2. Tipografia com Personalidade (Máximo 2 Famílias)
- Evite usar uma única sans genérica com pesos parecidos em toda a interface.
- Combine **uma fonte expressiva para títulos** (serifa ou grotesca com personalidade) e **uma sans neutra para leitura**, ou uma única família com contraste forte de peso e escala.
- Priorize fontes gratuitas e confiáveis (ex.: Google Fonts) compatíveis com o estilo definido.

### 3. Escala Tipográfica Real
- Elimine títulos apenas ligeiramente maiores que o corpo.
- Adote uma escala fixa e com contraste real — ex.: **`14, 16, 20, 28, 40, 56`** (`px`), com título do hero em **`56px`** no desktop.
- O título principal deve comandar a leitura da tela imediatamente.

### 4. Espaçamento na Regra dos 8 Pontos (8pt Grid)
- Use **exclusivamente múltiplos de `4` e `8`**: `4, 8, 12, 16, 24, 32, 48, 64, 96`.
- Proíba valores quebrados (`13px`, `17px`, `22px`, etc.).
- Garanta sempre **mais espaço entre seções do que dentro delas** para criar agrupamento natural.

### 5. Uma Única Cor de Destaque + Base Neutra
- Proíba gradientes roxo/azul/rosa no fundo.
- Construa a tela sobre base neutra (off-white, cinza claro ou escuro neutro).
- Use **uma única cor de destaque** reservada apenas para CTA principal, links e métricas-chave.

### 6. Hierarquia: Uma Ação Principal por Tela
- Defina qual é a única ação prioritária da tela; só ela recebe cor de destaque e maior peso visual.
- Rebaixe ações concorrentes para botão secundário discreto ou link de texto.

### 7. Zero Emojis e Zero Ícone de Brilho (`✨`)
- Remova emojis de títulos, subtítulos, badges e botões.
- Remova o ícone de brilho (`✨`).
- Use **um único set de ícones** (ex.: Lucide, Phosphor ou Radix Icons), mantendo o mesmo `strokeWidth` e escala proporcional em toda a tela.

### 8. Raio de Borda e Sombra com Moderação
- Defina um raio padrão contido (**`6px` a `12px`**, padrão sugerido **`8px`**).
- Proíba sombras coloridas e sombras pesadas em cards comuns.
- Separe cards do fundo com **borda fina (`1px`)** ou diferença sutil de cor de superfície. Reserve sombra apenas para camadas elevadas reais (dropdowns, popovers, modais).

### 9. Microcopy Concreta Focada no Cliente
- O título deve declarar **resultado concreto + para quem é**.
- **Termos proibidos:** `"Transforme sua ideia em realidade"`, `"Leve seu negócio para o próximo nível"`, `"Revolucione"`, `"Potencialize com IA"`.
- Botões descrevem a ação exata (ex.: `"Criar minha primeira tela"`, `"Ver como funciona"`) em vez de rótulos vagos (`"Saiba mais"`, `"Enviar"`).

### 10. Quebrar o Bloco de 3 Cards Iguais
- Evite grades simétricas de 3 cards idênticos lado a lado com ícone no topo.
- Varie peso visual e formato dos blocos:
  - 1 bloco principal grande (ex.: print do produto) + 2 blocos menores ao lado;
  - Lista editorial com divisórias finas;
  - Alternância texto + visual em zigue-zague.

### 11. Mostrar o Produto de Verdade
- Proíba ilustrações 3D genéricas, personagens flutuando e blobs decorativos.
- Use print real da interface (com dados realistas do domínio), demonstração curta em vídeo ou fotografia real.

### 12. Estados Vazios, de Erro e de Carregamento Obrigatórios
Nunca entregue apenas o estado preenchido:
- **Empty state:** explica o estado atual e oferece o CTA direto do próximo passo (ex.: *"Você ainda não tem projetos. Crie o primeiro aqui."*).
- **Error state:** informa claramente o que falhou e como o usuário resolve ou tenta novamente.
- **Loading state:** usa *skeleton* compatível com o layout real em vez de spinner solto.

---

## 4. Modos de Execução

### Modo A — Criar Tela Nova
1. Preencha o briefing da Seção 2.
2. Aplique integralmente os 12 ajustes (Seção 3), incluindo `empty`, `error` e `loading` states.
3. Execute o **Gate de Verificação Visual** (Seção 5).

### Modo B — Auditar e Corrigir Tela Existente
1. Liste quais dos **10 Sinais de Cara de IA** aparecem na tela (com localização exata).
2. Mapeie cada problema ao ajuste correspondente (1 a 12).
3. Aplique as correções priorizando direção visual, tipografia/escala, grid 8pt, cor/CTA único, quebra dos 3 cards e microcopy.
4. Execute o **Gate de Verificação Visual** (Seção 5) e apresente o antes/depois do que foi corrigido.

---

## 5. Gate de Verificação Visual (Obrigatório no Final)

Antes de considerar a tarefa concluída:

1. **Inspeção em dois viewports** (quando houver preview/browser disponível):
   - **Desktop (`1440px`)**
   - **Mobile (`390px`)**
2. **Auditoria crítica do próprio output:**
   - Revise o print gerado contra os **10 Sinais** e os **12 Ajustes**.
   - Liste explicitamente qualquer elemento que ainda pareça genérico ou feito no piloto automático.
3. **Iteração obrigatória:**
   - Corrija os pontos encontrados e valide novamente antes de entregar a resposta final.
