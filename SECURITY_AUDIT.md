# Auditoria de Segurança e Roadmap de Correção — ZenTask

Este documento lista as vulnerabilidades identificadas no código-fonte do projeto **ZenTask**, classificadas por severidade, juntamente com um roadmap prático em fases para remediação e validação.

---

## Resumo Executivo

| Severidade | Quantidade | Foco Principal |
| :--- | :---: | :--- |
| **Crítica** | 4 | Isolamento multi-tenant (IDOR entre empresas) e tomada/sobrescrita de contas |
| **Alta** | 3 | Contas desativadas com acesso ativo e ausência de checagem RBAC em Server Actions e páginas |
| **Média** | 5 | TLS sem verificação de certificado, vazamento de estado/e-mail e injeção de HTML |
| **Baixa / Hardening** | 2 | Cabeçalhos de segurança HTTP, configuração de rota Auth e credenciais de seed |
| **Total** | **14** | |

---

## Lista de Vulnerabilidades

### Críticas

#### 1. Vazamento total de chamados entre empresas no Painel Kanban
- **Arquivo:** `src/app/(platform)/[companySlug]/tickets/board/_components/tickets-board-content.tsx` (linhas 13–24)
- **Descrição:** A consulta `db.query.ticketTable.findMany` filtra apenas por `status` (`OPEN`, `IN_PROGRESS`, `DONE`) e **não aplica filtro por `companyId`**. Além disso, retorna relações completas (`company`, `sector`, `createdBy` e `assignments.user`).
- **Impacto:** Qualquer usuário autenticado que acessar `/[companySlug]/tickets/board` visualiza chamados, setores, empresas e dados de usuários de **todas as empresas** do banco de dados.
- **Correção esperada:**
  - Receber `companyId` do usuário autenticado da sessão (`user.companyId`) e filtrar obrigatoriamente com `and(eq(ticketTable.companyId, companyId), inArray(...))`.
  - Restringir as colunas retornadas nas relações (`createdBy`, `assignments.user`) apenas ao necessário para exibição (ex.: `id`, `name`).

#### 2. IDOR Cross-Tenant no Dashboard e nos Relatórios via `companySlug` da URL
- **Arquivos:**
  - `src/app/(platform)/layout.tsx` (linhas 18–24)
  - `src/app/(platform)/[companySlug]/dashboard/page.tsx` (linhas 16–30)
  - `src/app/(platform)/[companySlug]/reports/page.tsx` (linhas 13–26)
  - `src/app/(platform)/[companySlug]/dashboard/_components/dashboard-content.tsx` (linhas 19–26)
  - `src/app/(platform)/[companySlug]/reports/_components/reports-content.tsx` (linhas 9–12)
  - `src/helpers/services/dashboard/get-dashboard-data.ts` (linhas 25–39, 332–343)
- **Descrição:** As páginas `DashboardPage` e `ReportsPage` repassam o parâmetro `companySlug` da URL diretamente para `getCachedDashboardData`, que resolve o `companyId` pelo slug sem validar se o usuário autenticado pertence àquela empresa. O layout `(platform)` também chama apenas `requireServerUser()`, sem validar o `companySlug` da rota.
- **Impacto:** Um usuário autenticado da Empresa A pode alterar o `companySlug` na URL para acessar métricas, contagem de tickets por setor, timeline e produtividade/nomes de colaboradores da Empresa B.
- **Correção esperada:**
  - Validar no layout ou em um guard central de tenant que `companySlug === user.company.slug` (retornando `notFound()` ou redirecionando para a própria empresa em caso de divergência).
  - Alterar `getDashboardData` e `getCachedDashboardData` para receber `companyId` diretamente da sessão (`user.companyId`), em vez de confiar em `companySlug` vindo da URL.

#### 3. IDOR Cross-Tenant na atualização e desativação de colaboradores
- **Arquivos:**
  - `src/actions/collaborators/update-collaborator.ts` (linhas 28–36)
  - `src/actions/collaborators/deactivate-collaborator.ts` (linhas 32–37)
- **Descrição:** Ambas as Server Actions verificam se o gestor possui `"user:manage"` na própria empresa, mas executam `UPDATE user SET ... WHERE id = parsedInput.id` **sem restringir por `companyId = manager.companyId`**. Além disso, `updateCollaborator` aceita `roleId`, `jobRoleId` e `sectorId` sem validar se pertencem à empresa do gestor.
- **Impacto:** Um gestor mal-intencionado da Empresa A pode editar cargo/setor/papel ou desativar qualquer usuário da Empresa B apenas informando o UUID do alvo.
- **Correção esperada:**
  - Usar `and(eq(userTable.id, parsedInput.id), eq(userTable.companyId, manager.companyId))` na cláusula `WHERE` de ambas as actions e verificar se algum registro foi atualizado (`.returning()`).
  - Validar no banco que `sectorId` e `jobRoleId` informados pertencem a `manager.companyId` e que `roleId` é válido.

#### 4. Sobrescrita de conta cross-tenant no fluxo de convite
- **Arquivos:**
  - `src/actions/collaborators/accept-invite.ts` (linhas 11–71)
  - `src/actions/collaborators/invite-collaborator.ts` (linhas 15–38)
- **Descrição:** `acceptInvite` é uma action pública que não exige sessão autenticada nem valida se o chamador é o proprietário do e-mail convidado. Ela atualiza `userTable` filtrando apenas por `eq(userTable.email, invite.email)` e sobrescreve `companyId`, `sectorId`, `roleId`, `jobRoleId`, `isActive` e `emailVerified`. Como `inviteCollaborator` também não impede convidar um e-mail já cadastrado no sistema, um convite pode alterar o vínculo e privilégios de uma conta existente em outra empresa.
- **Impacto:** Um gestor pode convidar o e-mail de um usuário de outra empresa (ou um atacante com acesso ao token pode acionar `acceptInvite` diretamente) para sequestrar/reassociar o vínculo do usuário para outra empresa e papel.
- **Correção esperada:**
  - Impedir em `inviteCollaborator` o envio de convite para e-mails já existentes em `userTable`.
  - Exigir em `acceptInvite` que o usuário esteja autenticado via sessão do Better Auth **e** que `session.user.email === invite.email` (ou realizar a criação de conta e vínculo de empresa/cargo/setor atomicamente no servidor, com transação, sem permitir sobrescrita de contas preexistentes).

---

### Altas

#### 5. Usuários desativados (`isActive: false`) continuam com acesso total ao sistema
- **Arquivos:**
  - `src/helpers/server/user/get-server-user.ts` (linhas 44–53)
  - `src/actions/authentication.ts` (linhas 13–37)
  - `src/lib/can.ts` (linhas 26–36)
  - `src/actions/collaborators/deactivate-collaborator.ts` (linhas 32–42)
  - `src/app/inactive/page.tsx` (linhas 14–33)
- **Descrição:** Embora exista uma página `/inactive`, o campo `userTable.isActive` não é verificado em `signIn`, `getServerUser`, `requireServerUser` ou `can()`. Além disso, `deactivateCollaborator` não invalida as sessões ativas em `sessionTable`.
- **Impacto:** Um colaborador desativado continua realizando login, mantendo sessões antigas válidas e executando Server Actions normalmente.
- **Correção esperada:**
  - Verificar `isActive` em `signIn`, `getServerUser` (ou `requireServerUser`, redirecionando para `/inactive`) e `can()` (retornando `false` se `!currentUser.isActive`).
  - Deletar os registros do usuário em `sessionTable` dentro de `deactivateCollaborator`.
  - Corrigir o redirect de `src/app/inactive/page.tsx` linha 31 (`/dashboard` sem `companySlug` gera rota quebrada).

#### 6. Ausência de verificação de permissão (RBAC) e validação de tenant em Server Actions de chamados
- **Arquivos:**
  - `src/actions/tickets/assign-ticket.ts` (linhas 15–46)
  - `src/actions/tickets/create-ticket.ts` (linhas 22–91)
- **Descrição:**
  - `assignTicket` não verifica `can(technician.id, "ticket:assign", ...)` e não valida se os `userIds` enviados pertencem à empresa `technician.companyId`.
  - `createTicket` não verifica `can(user.id, "ticket:create", ...)` e não valida se o `sectorId` informado pertence à empresa `user.companyId`.
- **Impacto:** Qualquer usuário comum autenticado consegue atribuir chamados (inclusive vinculando usuários de outras empresas) e criar chamados associados a setores de outras empresas.
- **Correção esperada:**
  - Exigir `can(user.id, "ticket:assign", { companyId: user.companyId, ticketId })` em `assignTicket` (ou regra equivalente de RBAC para técnicos/admins) e validar no banco que todos os `userIds` pertencem à mesma empresa e estão ativos.
  - Exigir `can(user.id, "ticket:create", { companyId: user.companyId })` em `createTicket` e validar que `sectorId` pertence a `user.companyId`.

#### 7. Páginas administrativas e Kanban sem verificação de permissão no servidor
- **Arquivos:**
  - `src/app/(platform)/[companySlug]/management/collaborators/page.tsx` (linhas 11–13)
  - `src/app/(platform)/[companySlug]/management/collaborators/create/page.tsx` (linhas 15–18)
  - `src/app/(platform)/[companySlug]/management/jobroles/page.tsx` (linhas 15–16)
  - `src/app/(platform)/[companySlug]/management/jobroles/create/page.tsx` (linhas 8–10)
  - `src/app/(platform)/[companySlug]/management/sectors/page.tsx` (linhas 15–16)
  - `src/app/(platform)/[companySlug]/management/sectors/create/page.tsx` (linhas 8–10)
  - `src/app/(platform)/[companySlug]/tickets/board/page.tsx` (linhas 10–12)
- **Descrição:** Essas páginas chamam apenas `requireServerUser()`, sem validar `user.permissions` (`user:manage`, `ticket:kanban:view`).
- **Impacto:** Usuários sem privilégios administrativos (como papel `USER`) podem acessar diretamente as URLs de gestão e visualizar a tabela de colaboradores (incluindo e-mails), cargos, setores e o painel Kanban.
- **Correção esperada:**
  - Criar um helper reutilizável `requirePermission(permissionKey)` que valide a permissão no servidor e redirecione (ou retorne erro 403/notFound) caso não autorizada.
  - Aplicá-lo em todas as páginas de gestão e no painel Kanban.

---

### Médias

#### 8. Validação de certificado TLS desativada na conexão com o PostgreSQL
- **Arquivo:** `src/db/index.ts` (linhas 9–11)
- **Descrição:** A conexão usa `ssl: { rejectUnauthorized: false }`.
- **Impacto:** Desativa a verificação da cadeia de certificação SSL do servidor PostgreSQL, permitindo ataques *Man-in-the-Middle* (MITM) no tráfego entre a aplicação e o banco.
- **Correção esperada:** Configurar `rejectUnauthorized: true` fornecendo o certificado CA do provedor quando necessário (ou usar `ssl: "require"`/`sslmode=verify-full` conforme suporte do provedor).

#### 9. Vazamento de existência e estado de chamados de outras empresas em `changeTicketStatus`
- **Arquivo:** `src/actions/tickets/change-ticket-status.ts` (linhas 31–60)
- **Descrição:** A action busca o ticket apenas pelo `id`, consulta `ticketAssignmentTable` e retorna uma mensagem de regra de negócio (`"Este chamado precisa de um responsável antes de alterar o status"`) **antes** de verificar `ticket.companyId !== user.companyId`.
- **Impacto:** Enumeração de UUIDs de chamados de outras empresas e inferência sobre o status/atribuição desses chamados.
- **Correção esperada:** Filtrar a query inicial por `and(eq(ticketTable.id, parsedInput.ticketId), eq(ticketTable.companyId, user.companyId))` e validar empresa e permissão antes de qualquer lógica de negócio.

#### 10. Falta de validação de tenant em `sectorId` e `jobRoleId` ao convidar colaborador
- **Arquivo:** `src/actions/collaborators/invite-collaborator.ts` (linhas 29–38)
- **Descrição:** Os IDs `sectorId` e `jobRoleId` vindos do cliente são gravados diretamente em `inviteTable` sem confirmar se pertencem a `manager.companyId`.
- **Impacto:** Um gestor pode associar um convidado a um setor ou cargo de outra empresa.
- **Correção esperada:** Consultar `sectorTable` e `jobRoleTable` com `companyId = manager.companyId` antes de criar o convite.

#### 11. Exposição de e-mail em convites expirados ou já utilizados
- **Arquivos:**
  - `src/actions/collaborators/get-invite-by-token.ts` (linhas 5–16)
  - `src/app/invite/page.tsx` (linhas 16–26)
- **Descrição:** `getInviteByToken` busca apenas por `inviteTable.token`, sem checar `acceptedAt` nem `expiresAt`.
- **Impacto:** A página `/invite?token=...` continua renderizando o formulário e expondo o endereço `invite.email` mesmo após o convite ter sido aceito ou expirado.
- **Correção esperada:** Filtrar `isNull(inviteTable.acceptedAt)` e `gt(inviteTable.expiresAt, new Date())` em `getInviteByToken` e retornar apenas o necessário para a UI.

#### 12. Injeção de HTML no template de e-mail de convite
- **Arquivo:** `src/lib/email/send-invite.ts` (linhas 17–20)
- **Descrição:** `company.name` e `inviteUrl` são interpolados diretamente em uma template string HTML sem escape.
- **Impacto:** Caso o nome da empresa contenha tags HTML, é possível injetar marcação arbitrária no corpo do e-mail enviado aos convidados.
- **Correção esperada:** Usar `@react-email/components` / `@react-email/render` (já instalados no `package.json`) para renderizar o template com escape automático, ou escapar explicitamente os caracteres HTML.

---

### Baixas / Hardening

#### 13. Ausência de cabeçalhos de segurança HTTP e hardening do Better Auth
- **Arquivos:**
  - `next.config.ts` (linhas 1–7)
  - `src/lib/auth.ts` (linhas 8–30)
  - `src/app/api/[...all]/route.ts` (linhas 1–4)
- **Descrição:**
  - `next.config.ts` não define security headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`).
  - O handler do Better Auth está montado no catch-all `/api/[...all]` em vez de `/api/auth/[...all]`, e não há configuração explícita de `trustedOrigins` ou `rateLimit` no `betterAuth(...)`.
- **Correção esperada:**
  - Adicionar `headers()` em `next.config.ts`.
  - Mover o handler para `src/app/api/auth/[...all]/route.ts`.
  - Configurar `trustedOrigins` e `rateLimit` no Better Auth.

#### 14. Senha fraca fixa no script de seed
- **Arquivo:** `src/db/seed.ts` (linhas 100–116)
- **Descrição:** O script cria `admin@acme.com` com a senha hardcoded `"admin123"`.
- **Correção esperada:** Obter a senha inicial via variável de ambiente (ex.: `SEED_ADMIN_PASSWORD`) e abortar o script se `NODE_ENV === "production"`.

---

## Roadmap de Correção

### Fase 1 — Isolamento Multi-Tenant e Integridade de Contas (Prioridade Imediata / Críticas)
**Objetivo:** Garantir que nenhum dado ou mutação ultrapasse a fronteira de `companyId` e fechar o fluxo de convite contra sobrescrita de contas.

- [x] **1.1** Criar um helper/guard de tenant para rotas autenticadas em `(platform)/[companySlug]` validando `companySlug === user.company.slug` (aplicar em `src/app/(platform)/layout.tsx` ou wrapper compartilhado e nas páginas `dashboard` e `reports`).
- [x] **1.2** Refatorar `getDashboardData` e `getCachedDashboardData` para operar por `companyId` proveniente da sessão (`user.companyId`), removendo a resolução via `companySlug` da URL.
- [x] **1.3** Corrigir `TicketsBoardContent` para filtrar `ticketTable` por `eq(ticketTable.companyId, user.companyId)` e limitar os campos retornados de usuários.
- [x] **1.4** Corrigir `updateCollaborator` e `deactivateCollaborator` adicionando `eq(userTable.companyId, manager.companyId)` no `WHERE` e validando que `sectorId` e `jobRoleId` pertencem à empresa do gestor.
- [x] **1.5** Blindar o fluxo de convite:
  - Bloquear convites em `inviteCollaborator` para e-mails já cadastrados em `userTable`.
  - Validar em `acceptInvite` a sessão autenticada do usuário convidado (`session.user.email === invite.email`) ou unificar a criação de usuário + aceite em uma transação no servidor sem permitir alteração de contas preexistentes.

### Fase 2 — Controle de Acesso (RBAC) e Ciclo de Vida de Sessão (Altas)
**Objetivo:** Garantir que permissões e status `isActive` sejam verificados no servidor em todas as páginas e Server Actions.

- [x] **2.1** Bloquear usuários com `isActive === false`:
  - Verificar `isActive` em `signIn`, `getServerUser` / `requireServerUser` e `can()`.
  - Remover sessões ativas em `sessionTable` dentro de `deactivateCollaborator`.
  - Ajustar o redirect em `src/app/inactive/page.tsx`.
- [x] **2.2** Adicionar checagens `can()` e validação de tenant em Server Actions de chamados:
  - `assignTicket`: validar permissão `ticket:assign` e garantir que `userIds` pertencem à mesma empresa e estão ativos.
  - `createTicket`: validar permissão `ticket:create` e garantir que `sectorId` pertence a `user.companyId`.
- [x] **2.3** Criar helper `requirePermission(permissionKey)` e aplicá-lo nas páginas:
  - `management/collaborators`, `management/collaborators/create` (`user:manage`)
  - `management/jobroles`, `management/jobroles/create` (`user:manage`)
  - `management/sectors`, `management/sectors/create` (`user:manage`)
  - `tickets/board` (`ticket:kanban:view`)

### Fase 3 — Proteção de Transporte, Validação de Dados e Prevenção de Vazamentos (Médias)
**Objetivo:** Corrigir validações secundárias, transporte TLS e geração de templates.

- [x] **3.1** Configurar SSL estrito em `src/db/index.ts` (`rejectUnauthorized: true` com CA confiável).
- [x] **3.2** Refatorar `changeTicketStatus` para filtrar `ticketTable` por `id` + `companyId` já na consulta inicial, evitando retorno de erro de negócio antes da checagem de tenant.
- [x] **3.3** Validar em `inviteCollaborator` que `sectorId` e `jobRoleId` pertencem a `manager.companyId`.
- [x] **3.4** Atualizar `getInviteByToken` para exigir `acceptedAt IS NULL` e `expiresAt > NOW()`.
- [x] **3.5** Migrar `sendInviteEmail` para um template React Email (`@react-email/components`) ou escapar os campos interpolados no HTML.

### Fase 4 — Hardening, Segurança de Infraestrutura e Verificação Final (Baixas)
**Objetivo:** Elevar a postura de segurança geral e adicionar testes de regressão.

- [x] **4.1** Configurar cabeçalhos HTTP de segurança (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `HSTS`) em `next.config.ts`.
- [x] **4.2** Mover o handler do Better Auth de `src/app/api/[...all]/route.ts` para `src/app/api/auth/[...all]/route.ts` e configurar `trustedOrigins` e `rateLimit` em `src/lib/auth.ts`.
- [x] **4.3** Alterar `src/db/seed.ts` para usar variável de ambiente na senha e impedir execução em `production`.
- [ ] **4.4** Executar bateria de verificação (testes de isolamento entre duas empresas, usuário desativado, usuário `USER` acessando rotas/actions de `ADMIN` e build/lint do projeto).
