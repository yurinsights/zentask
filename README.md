# ZenTask

O ZenTask é um sistema de chamados internos para equipes de TI, manutenção e suporte. Colaboradores abrem solicitações por setor e prioridade. A equipe de atendimento atribui responsáveis, acompanha o andamento e analisa os tempos de resolução. Cada empresa tem seu próprio espaço, identificado pelo slug na URL.

**[Baixar ZenTask para Windows · v1.0.0-beta](https://github.com/yurinsights/zentask/releases/download/v1.0.0-beta/ZenTask-Windows.zip)** · [Notas da versão](https://github.com/yurinsights/zentask/releases/tag/v1.0.0-beta)

Você só precisa do Docker Desktop e do ZIP acima. Os iniciadores cuidam da instalação do sistema e do banco de dados sem que você precise usar o terminal.

[Instalar no Windows](#instalar-no-windows) · [Cadastrar a equipe](#cadastrar-a-equipe) · [Resolver problemas](#resolver-problemas) · [Desenvolver](#desenvolvimento-local) · [Licença](#licença)

## Instalar no Windows

Esta edição funciona em **um computador**, no endereço [http://127.0.0.1:31370/authentication](http://127.0.0.1:31370/authentication). Cada conta tem seu próprio acesso no mesmo PC. Para usar o sistema em vários computadores, será necessário configurar uma implantação em rede com uma origem compartilhada.

1. **Prepare o Docker.** Baixe o [Docker Desktop para Windows](https://www.docker.com/products/docker-desktop/), instale e abra o programa. Se ele pedir o WSL 2 ou uma reinicialização, siga as instruções na tela. Aguarde o Docker iniciar em modo de contêineres Linux.
2. **[Baixe o ZIP para Windows](https://github.com/yurinsights/zentask/releases/download/v1.0.0-beta/ZenTask-Windows.zip) e extraia tudo.** Clique com o botão direito em `ZenTask-Windows.zip` e escolha **Extrair tudo**. Abra a pasta ZenTask. Mantenha os dois iniciadores junto à pasta `sistema`. Se baixou o código-fonte do GitHub, os iniciadores ficam ao lado de `compose.yaml`.
3. **Dê dois cliques em Iniciar ZenTask.cmd.** O Windows pode ocultar a extensão `.cmd`. Na primeira vez, mantenha a internet conectada e aguarde o download e a compilação. O navegador abre quando a aplicação estiver pronta.
4. **Crie sua conta imediatamente.** Use um PC de confiança. A primeira pessoa a preencher empresa, nome, e-mail e senha será a administradora. Use pelo menos oito caracteres e guarde a senha. Não há recuperação automática por e-mail nesta edição.
5. **Confira o painel.** O cadastro cria o setor Suporte e o cargo Gestor. Nos próximos acessos, use o e-mail e a senha que você escolheu. Uma instalação com empresa cadastrada vai direto para o login.

### Abrir e fechar no dia a dia

- **Abrir** — inicie o Docker Desktop e dê dois cliques em **Iniciar ZenTask**.
- **Trocar de pessoa** — no menu da conta, escolha **Sair da conta** antes de entregar o PC a outro colaborador.
- **Encerrar** — dê dois cliques em **Parar ZenTask**. Fechar apenas o navegador mantém o servidor ligado.

## Cadastrar a equipe

1. Entre como administrador. Em **Gestão**, cadastre os setores e os cargos da empresa.
2. Abra **Colaboradores → Adicionar colaborador**. Informe nome e e-mail. Selecione o cargo, a função e, se desejar, o setor.
3. Escolha uma senha provisória exclusiva com pelo menos oito caracteres. Clique em **Cadastrar colaborador** e entregue a senha em particular.
4. Peça à pessoa que entre com o e-mail e a senha provisória. Ela precisa definir uma senha diferente antes de acessar o sistema.

| Função | Para quem serve |
| --- | --- |
| `admin` | Administra a equipe, os setores e os cargos, além de acompanhar os chamados. |
| `technician` | Atende e distribui chamados. |
| `user` | Abre e acompanha os próprios chamados. |

O cargo descreve o trabalho da pessoa. A função define o acesso ao sistema. Para testar o fluxo, crie um usuário e um técnico. Entre como usuário, abra um chamado e depois entre como técnico para atribuir e acompanhar o atendimento pelo Kanban.

### Convites opcionais

O cadastro direto funciona sem serviço de e-mail. A opção de convite só aparece com o envio habilitado. O link de uma instalação local abre apenas no próprio computador.

Para habilitar o Resend no Docker, crie um arquivo `.env` ao lado de `compose.yaml` na pasta `sistema`. Substitua os exemplos por uma chave válida e um remetente autorizado. Pare e inicie o ZenTask novamente. Guarde esse arquivo em segredo e não o inclua em pacotes para distribuição.

```dotenv
ZENTASK_EMAIL_KEY=chave_do_resend
ZENTASK_EMAIL_FROM=convites@seudominio.com
```

Para desativar os envios, remova essas duas linhas e reinicie pelo iniciador. O cadastro direto permanece disponível.

## Dados e atualizações

O Docker mantém o PostgreSQL e os segredos nos volumes `zentask-local_data` e `zentask-local_keys`. Parar a aplicação preserva os dois volumes. **O ZIP não é um backup.** Não exclua esses volumes, não restaure o Docker de fábrica e não use `docker compose down -v` se deseja manter os dados.

Antes de atualizar, pare o ZenTask e faça uma cópia de segurança dos dois volumes. Extraia a nova versão em outra pasta no mesmo PC e use **Iniciar ZenTask**. O iniciador aplica as migrações no banco local e reutiliza as contas. Se configurou envio de e-mail, transfira o arquivo de configuração separadamente.

## Resolver problemas

| O que aconteceu | O que fazer |
| --- | --- |
| O instalador não encontra o Docker | Abra o Docker Desktop, aguarde a inicialização e tente novamente. Após instalar, talvez seja preciso reiniciar o Windows. |
| A janela diz que a instalação falhou | Verifique internet, espaço livre e se outro programa está usando a porta 31370. Consulte `instalacao.log` ao lado do iniciador. |
| O navegador não abriu | Abra [o login local](http://127.0.0.1:31370/authentication) no computador em que o Docker está rodando. |
| Apareceu Entrar em vez de Criar conta | A instalação já tem uma empresa. Use a conta existente. Não apague os volumes para recuperar o acesso. |
| O convite não aparece | O envio de e-mails está desligado. Use o cadastro com senha provisória ou configure o Resend. |

## Executar pelo repositório

Com Git e Docker Compose instalados, abra um terminal e execute os comandos abaixo. Se o repositório já estiver aberto na pasta do projeto, basta o último comando.

```bash
git clone https://github.com/yurinsights/zentask.git
cd zentask
docker compose up -d --build --wait
```

Abra [o primeiro acesso](http://127.0.0.1:31370/authentication). Para parar, execute `docker compose stop`. O Compose usa seu próprio banco PostgreSQL com TLS e gera os segredos localmente.

Para preparar o ZIP de distribuição no Windows, use `powershell -File scripts/package-windows.ps1` na raiz do repositório. O resultado fica em `build/ZenTask-Windows.zip`. O script inclui o código rastreado pelo Git, os iniciadores, o guia e a licença. Não inclui o banco nem o arquivo `.env`.

## Desenvolvimento local

Use Node.js 22, pnpm 12.18.0 e PostgreSQL com TLS. Em um clone do repositório:

1. Execute `pnpm install --frozen-lockfile`.
2. Copie [`.env.example`](.env.example) para `.env`. Aponte `DATABASE_URL` para um banco de desenvolvimento vazio. Se necessário, informe o certificado PEM em `DATABASE_CA_CERT`.
3. Gere um segredo com `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"` e salve em `BETTER_AUTH_SECRET`. Mantenha `BETTER_AUTH_URL` e `NEXT_PUBLIC_APP_URL` em `http://localhost:3000`.
4. Execute `pnpm exec drizzle-kit migrate` apenas na base de desenvolvimento preparada para isso. Em bases legadas, confira o histórico das migrações antes de prosseguir.
5. Com `ZENTASK_LOCAL_SETUP=1`, execute `pnpm dev --hostname 127.0.0.1` e acesse [o cadastro local](http://localhost:3000/authentication). Após criar a conta, desative a opção com `ZENTASK_LOCAL_SETUP=0` e reinicie. Não exponha o cadastro inicial em uma origem pública.

Fora do Docker, o envio opcional usa `RESEND_API_KEY` e `EMAIL_FROM`. Deixe a chave vazia para desativá-lo. O pool usa até dez conexões por padrão. Ajuste `DB_POOL_MAX` conforme o banco e use `DB_PREPARE=false` para pools incompatíveis com prepared statements.

### Comandos

| Comando | Uso |
| --- | --- |
| `pnpm dev` | Inicia o servidor de desenvolvimento. |
| `pnpm test` | Executa os testes de regras, formulários, convites e relatórios em Node e PGlite. |
| `pnpm lint` | Executa o ESLint e rejeita avisos. |
| `pnpm typecheck` | Gera os tipos das rotas e executa o TypeScript. |
| `pnpm test:browser` | Testa migrações, primeiro acesso, concorrência e navegação após o build. |
| `pnpm run check` | Executa a sequência local de validação, incluindo Drizzle e navegador. |
| `pnpm build` | Gera o build de produção. |
| `pnpm start` | Inicia o servidor com o build de produção. |

### Validação local e CI

O [workflow de CI](.github/workflows/ci.yml) roda em pushes e pull requests. Para reproduzir a sequência localmente, use Node 22, pnpm 12.18.0, Docker com contêineres Linux e OpenSSL 3. No Windows, o teste usa o Edge e o OpenSSL do Git. Configure `OPENSSL_BIN` para outro caminho. No Linux, instale o navegador com `pnpm exec playwright-core install --with-deps chromium`. Execute `pnpm run check` com a porta 34987 disponível.

O teste inicia um PostgreSQL 16 temporário com TLS. Uma base verifica a atualização desde a 0004, o bloqueio de um segundo administrador inicial, dez criações simultâneas de chamados e o aceite único de um convite com e-mail simulado. Outra recebe as migrações desde o início e dados fictícios para testar os três perfis. A recuperação de falhas simula uma tabela indisponível nessa segunda base. O teste descarta o contêiner ao terminar. O CI usa configurações fictícias e não executa migrações no banco da aplicação.

## Arquitetura

O ZenTask é um monólito modular. Os módulos compartilham uma aplicação Next.js, um banco PostgreSQL e um único processo de implantação.

O projeto usa Next.js 16 com App Router, React 19, TypeScript e Tailwind CSS 4. O Better Auth gerencia sessões com e-mail e senha. Drizzle ORM conecta a aplicação ao PostgreSQL, Zod valida entradas nas Server Actions e Recharts renderiza os gráficos.

As páginas privadas ficam sob `/{companySlug}`. No servidor, o layout confere o slug da empresa da sessão, as consultas usam o ID da empresa como escopo e as operações protegidas verificam permissões por papel. As consultas em cache usam tags por empresa para atualizar as telas após alterações.

| Diretório | Conteúdo |
| --- | --- |
| [`src/app/`](src/app/) | Página pública, login, convites, rotas autenticadas e endpoints de autenticação. |
| [src/modules/](src/modules/) | Autenticação, chamados, colaboradores, setores, cargos, dashboard e relatórios. |
| [src/server/](src/server/) | Clientes de Server Actions, escopo de empresa, cache, ambiente e erros. |
| [src/lib/](src/lib/) | Integrações com Better Auth e Resend e utilitários comuns. |
| [src/db/](src/db/) e [drizzle/](drizzle/) | Esquema, relações, cadastro inicial e migrações SQL. |
| [src/components/](src/components/) | Interface compartilhada entre módulos. |

### Organização de um módulo

Cada módulo cria apenas as pastas de que precisa. Em [chamados](src/modules/tickets/), a ação [change-ticket-status.ts](src/modules/tickets/actions/change-ticket-status.ts) valida a entrada, consulta o chamado da empresa, aplica as regras de participação e status, grava a mudança e invalida o cache.

| Pasta | Responsabilidade |
| --- | --- |
| [actions/](src/modules/tickets/actions/) | Uma Server Action por arquivo, com autorização, escrita e transações. |
| [queries/](src/modules/tickets/queries/) | Leituras e consultas com cache. |
| [schemas/](src/modules/tickets/schemas/) | Validação de entradas com Zod. |
| [rules/](src/modules/tickets/rules/) | Regras puras e testes unitários. |
| [components/](src/modules/tickets/components/) | Interface reutilizável do módulo. |
| [types/](src/modules/tickets/types/), [mappers/](src/modules/tickets/mappers/) e [constants/](src/modules/tickets/constants/) | Tipos, conversões de dados e constantes do módulo. |

## Licença

O ZenTask é distribuído sob a [licença MIT](LICENSE). As dependências e os recursos de terceiros mantêm suas próprias licenças.
