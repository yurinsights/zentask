import Image from "next/image";
import { Icon } from "./icons";
import { repositoryUrl } from "./navigation";
import { AccessLink } from "./access-link";

export function CtaSection() {
  return (
    <section className="closing center" aria-labelledby="closing-title">
      <div data-reveal="">
        <Image
          unoptimized
          src="/icon-logo.png"
          width={282}
          height={247}
          alt=""
        />
        <h2 id="closing-title">
          Organize os chamados da sua equipe de graça com o ZenTask.
        </h2>
        <p className="closing-lead">
          100% gratuito e open source — sem cartão de crédito, sem mensalidade e
          sem limite de usuários ou chamados.
        </p>
        <div className="actions">
          <AccessLink />
          <a className="zen-action" href={repositoryUrl}>
            <Icon name="github" />
            Ver no GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
