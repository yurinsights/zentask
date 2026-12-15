# ZenTask em 15/12/2026 após M-07

Pausa solicitada na branch `dev`. Este checkpoint substitui as orientações de retomada anteriores. O commit que contém este arquivo reúne A-11, M-01, M-02, M-03 e M-07. O commit anterior, `bfbea1d`, contém paginação e concorrência. Nenhum push foi solicitado.

## Retomar pela revisão final da Fase 2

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
