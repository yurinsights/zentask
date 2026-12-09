# ZenTask

O ZenTask é um sistema de chamados internos para equipes de TI, manutenção e suporte. Colaboradores abrem solicitações por setor e prioridade. A equipe de atendimento atribui responsáveis, acompanha o andamento e analisa os tempos de resolução. Cada empresa tem seu próprio espaço, identificado pelo slug na URL.

## Funcionalidades

- **Chamados** com numeração por empresa, prioridades baixa, média e alta, atribuição a técnicos e acompanhamento em lista ou quadro Kanban. Os status são aberto, em andamento e concluído.
- **Dashboard** com volume de chamados, tempo de resolução e carga por setor, com visão mensal ou anual.
- **Relatórios** com desempenho por técnico, tempo de resolução e idade dos chamados pendentes. Há filtros por período, setor, prioridade e técnico, além de exportação do resumo em CSV.
- **Gestão da empresa** com cadastro de setores e cargos, convites por e-mail e edição ou desativação de colaboradores. Papéis e permissões controlam o acesso aos recursos.

## Desenvolvimento local

Você precisa de **Node.js 22**, **pnpm** e um **PostgreSQL de desenvolvimento com TLS**.

```bash
git clone --branch dev https://github.com/yurinsights/zentask.git
cd zentask
pnpm install --frozen-lockfile
```

Crie um arquivo `.env` na raiz. Use a URL e as credenciais do seu banco de desenvolvimento e gere um valor exclusivo para `BETTER_AUTH_SECRET` com `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`.

```dotenv
DATABASE_URL=postgresql://usuario:senha@host:5432/zentask?sslmode=require
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=seu_segredo_gerado
NEXT_PUBLIC_APP_URL=http://localhost:3000
RESEND_API_KEY=sua_chave_resend
SEED_ADMIN_PASSWORD=sua_senha_de_desenvolvimento
```

`BETTER_AUTH_URL` define a origem da autenticação. `NEXT_PUBLIC_APP_URL` é a origem usada nos links de convite e na lista de origens confiáveis. Se o certificado do PostgreSQL exigir uma autoridade certificadora própria, defina `DATABASE_CA_CERT` com o conteúdo PEM da CA. `RESEND_API_KEY` configura o cliente de e-mail. Para enviar convites a destinatários externos, configure um remetente de domínio verificado no [módulo de envio](src/lib/email/send-invite.ts), que usa o domínio de teste `resend.dev`.

### Banco e primeiro acesso

Em um banco de desenvolvimento vazio, aplique as migrações e execute o seed uma vez. `SEED_ADMIN_PASSWORD` precisa ter pelo menos oito caracteres.

```bash
pnpm exec drizzle-kit migrate
pnpm db:seed
```

O seed cria a empresa `acme` e a conta `admin@acme.com`. Como o seed grava o provedor `email` e um hash bcrypt, ajuste a credencial dessa conta de desenvolvimento para o formato `credential` do Better Auth antes de entrar. Execute o trecho abaixo na raiz em Bash ou Git Bash, usando o mesmo `.env` do seed.

```bash
node --env-file=.env --input-type=module <<'JS'
import { hashPassword } from "better-auth/crypto";
import postgres from "postgres";

const { DATABASE_URL, DATABASE_CA_CERT, SEED_ADMIN_PASSWORD } = process.env;
const sql = postgres(DATABASE_URL, {
  ssl: { rejectUnauthorized: true, ca: DATABASE_CA_CERT },
});

try {
  const passwordHash = await hashPassword(SEED_ADMIN_PASSWORD);
  const { count } = await sql`
    UPDATE account
    SET provider_id = 'credential', password = ${passwordHash}, updated_at = NOW()
    FROM "user" AS u JOIN company AS c ON c.id = u.company_id
    WHERE account.user_id = u.id
      AND account.provider_id = 'email'
      AND u.email = 'admin@acme.com'
      AND c.slug = 'acme'
  `;
  if (count !== 1) throw new Error("A conta inicial do seed não foi encontrada.");
} finally {
  await sql.end();
}
JS
```

Execute `pnpm dev` e abra a rota `/authentication` em `http://localhost:3000`. Entre com `admin@acme.com` e o valor de `SEED_ADMIN_PASSWORD` para acessar `/acme/dashboard`. O quadro Kanban exige a permissão `ticket:kanban:view`, que o seed atual não atribui ao administrador inicial.

### Comandos

| Comando | Uso |
| --- | --- |
| `pnpm dev` | Inicia o servidor de desenvolvimento. |
| `pnpm lint` | Executa o ESLint. |
| `pnpm build` | Gera o build de produção. |
| `pnpm start` | Inicia o servidor com o build de produção. |

## Arquitetura

O projeto usa Next.js 16 com App Router, React 19, TypeScript e Tailwind CSS 4. O Better Auth gerencia sessões com e-mail e senha. Drizzle ORM conecta a aplicação ao PostgreSQL, Zod valida entradas nas Server Actions e Recharts renderiza os gráficos.

As páginas privadas ficam sob `/{companySlug}`. No servidor, o layout confere o slug da empresa da sessão, as consultas usam o ID da empresa como escopo e as operações protegidas verificam permissões por papel. As consultas em cache usam tags por empresa para atualizar as telas após alterações.

| Diretório | Conteúdo |
| --- | --- |
| [`src/app/`](src/app/) | Página pública, login, convites, rotas autenticadas e endpoints de autenticação. |
| [`src/actions/`](src/actions/) | Operações de escrita para chamados, colaboradores, setores e cargos. |
| [`src/helpers/`](src/helpers/) | Consultas para as telas e verificações de sessão, empresa e permissões. |
| [`src/db/`](src/db/) e [`drizzle/`](drizzle/) | Esquema, relações, seed e migrações SQL. |
| [`src/features/`](src/features/) e [`src/components/`](src/components/) | Interface dos módulos e componentes compartilhados. |
