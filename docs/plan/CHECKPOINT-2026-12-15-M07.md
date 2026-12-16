# ZenTask em 15/12/2026 após M-07

## Fase 4 — Validação local em 15/12/2026

A cópia limpa de `dc92235` passou em `pnpm install --frozen-lockfile --offline` e `pnpm run check` com Node 22.22.1, pnpm 12.18.0 e variáveis fictícias. O ESLint terminou sem avisos. Passaram a geração de tipos, o TypeScript, os 21 testes, a verificação do Drizzle e o build de 18 páginas.

No PostgreSQL 16 descartável com TLS, passaram a atualização da 0004 até a 0006, a preservação do chamado antigo, o seed repetido, dez criações simultâneas e o aceite único de convite. Uma segunda base recebeu as migrações desde o início. O Edge validou as seis contas das duas empresas, a paginação, a concorrência nas alterações, os relatórios e o CSV. A senha inválida e a indisponibilidade da tabela de chamados (`42P01`) foram simuladas. A recuperação funcionou.

Após a execução completa, o teste de convites no PGlite passou novamente com casos adicionais da 0005. A migração cancela convites vencidos e duplicados, preserva os aceites e mantém um convite ativo por empresa para o mesmo endereço. O Windows emitiu mensagens de caminho não encontrado durante os testes com PGlite, sem falhas ou testes pulados.

**Retomada.** Conferir o workflow em Linux com Chromium quando houver push ou PR autorizado. O banco configurado permaneceu intacto. Antes de qualquer migração nessa base, reconciliar a 0005 pendente, a 0006 aplicada manualmente e o histórico ausente do Drizzle em uma cópia. Ver [Banco configurado](#banco-configurado).

## Histórico das fases anteriores

## M-04 e M-05

Fase 3 concluída. Retomar pela Fase 4, B-01, B-02 e B-03. Passaram 18 testes, o build de 18 páginas, o ESLint nos arquivos alterados e a integração no Edge com seis contas de duas empresas. A última execução não registrou avisos de dimensões do Recharts nem o erro 419 observado antes na rota de empresa inválida. A falha de banco simulada produz o erro PostgreSQL 42P01 esperado. A falha do layout raiz não foi induzida.

O tema agora é compartilhado no layout raiz. As telas de erro permitem tentar novamente, e as rotas inválidas têm uma página 404 em português. A autenticação reutiliza o destino por perfil para sessões ativas. Mantivemos os limites de Suspense existentes com um indicador de carregamento acessível.

A paleta de comandos acompanha a ordem das opções na tela e restaura o foco ao fechar. No Kanban, abrir o chamado e mover o status são controles independentes. Os formulários mostram o envio em andamento. A atribuição informa quando não há técnicos disponíveis. O gestor pode reativar colaboradores inativos da própria empresa. A reativação preserva o perfil e exige novo login após a desativação.

Para verificar a recuperação de erros, o teste de navegador renomeia temporariamente a tabela de chamados no PostgreSQL descartável e a restaura antes de tentar novamente. O teste verifica também a disponibilidade do menu e os fluxos de teclado e reativação. O gráfico de pizza deixou de aninhar contêineres responsivos. Os gráficos partem de dimensões positivas até o navegador medir o espaço disponível.

## Histórico da Fase 3 após A-04 e A-06

As alterações das fases 2 e 3 após 98ee712 estão locais.

As ações de cadastro, edição, desativação, atribuição e status agora exigem confirmação explícita de sucesso. A navegação usa o escopo do perfil e omite os dois links de configurações sem página. A página pública já tinha links internos válidos.

Passaram 18 testes, ESLint nos arquivos alterados, build de 18 páginas e integração no Edge com PostgreSQL descartável, duas empresas e seis contas. O navegador verificou as âncoras da página pública, o acesso ao login, saída e reentrada dos três perfis em alpha e a criação de setor após nome inválido e duplicidade. A falha de rede e as respostas incompletas foram simuladas nos testes do utilitário de mutações.

## Revisão da Fase 2 após 98ee712

Em C-03 já existe apenas `/api/auth/[...all]`. O cliente usa o caminho padrão, a origem é configurada e o segredo é obrigatório.

Em A-02, a sessão do banco configurado informou GMT e o driver preservou o horário UTC em um parâmetro de teste. Os 29 chamados e 15 conclusões são compatíveis com essa convenção. A origem de cada horário antigo permanece sem comprovação independente. A auditoria foi somente leitura. A situação das migrações abaixo permanece inalterada.

Corrigido o cálculo da idade dos chamados em sessões fora de UTC. O novo teste cobre a virada de domingo para segunda, de mês e de ano no último microssegundo de 2023 e à meia-noite de 2024 em São Paulo, com sessões UTC e São Paulo. Passaram 16 testes, TypeScript, ESLint nos arquivos alterados, build de 18 páginas e integração no Edge com seis contas, incluindo concorrência e paginação. Persistem avisos de dimensão do Recharts.

No build de produção com PostgreSQL 16 descartável, o teste do Edge mediu da navegação até o botão de exportação ficar visível. Em alpha, a primeira visita com prioridade baixa levou 894 ms e a repetição após mudar a prioridade levou 670 ms. Em beta foram 961 ms e 726 ms. Em ambas, pg_stat_statements registrou uma execução da consulta de resumo na primeira visita e zero na repetição. Os CSVs foram idênticos por empresa. São amostras individuais de navegação, separadas do benchmark SQL abaixo.

## Orientações anteriores à revisão

1. Conferir `git status -sb` e `git log -4 --oneline`.
2. Começar por A-02. Verificar em leitura se os horários históricos sem fuso foram gravados em UTC, como assumem as consultas atuais. Comparar limites de dia, mês e ano em São Paulo no dashboard, relatórios e CSV. Não converter registros históricos sem evidência da origem dos horários.
3. Revisar os critérios de saída da Fase 2 no plano local antes da Fase 3 de navegação e experiência.

## Decisões e validação

- Criações usam a data de abertura. Conclusões e tempos usam a última conclusão vigente. Reabrir remove a conclusão anterior. Chamados compartilhados contam uma vez no total e uma vez por responsável.
- Dashboard mensal e anual segue o calendário de São Paulo. Relatórios de 7, 30 ou 90 dias incluem hoje. Datas personalizadas, URL, cache e CSV foram alinhados.
- A invalidação distingue criação, atribuição e status, inclusive quando uma reabertura remove responsáveis inelegíveis. A lista e o Kanban compartilham avatares.
- Em PostgreSQL 16 descartável com 20 mil chamados e quatro relatórios simultâneos, as consultas caíram de 13 para 10 ou 8 com catálogo reutilizado. O p95 foi de 199,20 ms para 165,50 ms ou 174,14 ms, respectivamente. O benchmark simula a reutilização do catálogo em memória.
- Passaram 15 testes, build de 18 páginas, ESLint nos arquivos verificados e integração no Edge com duas empresas e seis contas. Persistem avisos de dimensões do Recharts.

## Banco configurado

A alteração SQL da 0006 foi aplicada diretamente em transação. A consulta Drizzle da lista retornou dez chamados com versão válida. A 0005 de convites segue pendente. Não havia histórico Drizzle visível. Reconciliar o esquema e o histórico e ensaiar em cópia antes de aplicar novas migrações. Evitar reaplicar a sequência completa.
