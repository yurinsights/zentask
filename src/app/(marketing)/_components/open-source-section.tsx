"use client";

import { useState } from "react";
import { Icon } from "./icons";
import { repositoryUrl } from "./navigation";

const setupCommands = `git clone --branch dev https://github.com/yurinsights/zentask.git
cd zentask
pnpm install --frozen-lockfile
pnpm exec drizzle-kit migrate
pnpm db:seed
pnpm dev`;

const stackItems = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Drizzle ORM",
  "PostgreSQL",
  "Better Auth",
] as const;

const freeHighlights = [
  "Grátis para usar — sem mensalidade ou cobrança por assento",
  "Sem cartão de crédito, plano pago ou limite de chamados",
  "Código-fonte aberto e auditável para hospedar onde preferir",
] as const;

export function OpenSourceSection() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(setupCommands);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="oss" id="open-source" aria-labelledby="oss-title">
      <div className="wrap oss-grid">
        <div data-reveal="">
          <span className="label">Gratuito e open source</span>
          <h2 id="oss-title">De graça para sempre. Sem planos ocultos.</h2>
          <p className="section-lead">
            O ZenTask é 100% gratuito e de código aberto. Suba na sua própria
            infraestrutura com Node.js e PostgreSQL e organize a fila da empresa
            inteira sem pagar licença por usuário.
          </p>
          <ul className="oss-highlights">
            {freeHighlights.map((item) => (
              <li key={item}>
                <span className="oss-check" aria-hidden="true">
                  <Icon name="check" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <ul className="stack-list" aria-label="Tecnologias utilizadas">
            {stackItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="oss-actions">
            <a className="zen-action" href={repositoryUrl}>
              <Icon name="github" />
              Ver código no GitHub
              <Icon name="up-right" />
            </a>
          </div>
        </div>

        <div className="terminal-frame" data-reveal="">
          <div className="terminal">
            <div className="terminal-chrome">
              <span className="terminal-title">
                <Icon name="terminal" />
                zentask — setup local
              </span>
              <button
                type="button"
                className="copy-btn"
                onClick={handleCopy}
                aria-label={
                  copied
                    ? "Comandos copiados para a área de transferência"
                    : "Copiar comandos de instalação"
                }
              >
                <Icon name={copied ? "check" : "copy"} />
                <span>{copied ? "Copiado" : "Copiar"}</span>
              </button>
            </div>
            <pre className="terminal-code">
              <code>
                <span className="t-comment">
                  # 1. Clone o repositório e instale as dependências
                </span>
                {"\n"}
                <span className="t-prompt">$</span> git clone --branch dev{" "}
                {repositoryUrl}.git{"\n"}
                <span className="t-prompt">$</span> cd zentask &amp;&amp; pnpm
                install --frozen-lockfile{"\n\n"}
                <span className="t-comment">
                  # 2. Aplique as migrações e crie os dados iniciais
                </span>
                {"\n"}
                <span className="t-prompt">$</span> pnpm exec drizzle-kit
                migrate{"\n"}
                <span className="t-prompt">$</span> pnpm db:seed{"\n\n"}
                <span className="t-comment"># 3. Inicie o servidor local</span>
                {"\n"}
                <span className="t-prompt">$</span> pnpm dev
              </code>
            </pre>
            <div className="terminal-foot">
              <span>Node.js 22+</span>
              <span>PostgreSQL com TLS</span>
              <span>Convites via Resend</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
