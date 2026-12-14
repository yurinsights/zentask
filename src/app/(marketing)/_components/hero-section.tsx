import { Icon } from "./icons";
import { repositoryUrl } from "./navigation";
import { AccessLink } from "./access-link";
import { Preview } from "./preview";

export function HeroSection() {
  return (
    <section className="hero center" aria-labelledby="hero-title">
      <div className="sky"></div>
      <div className="flight" aria-hidden="true">
        <svg viewBox="0 0 1440 420">
          <g>
            <path
              className="route"
              d="M-130 226C-11 352 159 292 137 237C119 192 52 256 118 276C166 290 214 246 249 198"
            />
            <use
              className="paper"
              href="#plane"
              transform="translate(194 161) rotate(-12) scale(.6)"
            />
          </g>
          <path
            className="route"
            d="M1470 387C1311 404 1144 321 1182 257C1214 202 1305 289 1231 300C1166 310 1136 219 1203 146"
          />
          <use
            className="paper"
            href="#plane"
            transform="translate(1160 78) rotate(-5) scale(.82)"
          />
        </svg>
      </div>
      <div className="intro">
        <h1 id="hero-title">
          Chamados internos <span>sob controle.</span>
        </h1>
        <p className="lead">
          O ZenTask é um sistema gratuito e{" "}
          <a className="source-link" href={repositoryUrl}>
            open source
          </a>{" "}
          para equipes de TI, manutenção e suporte acompanharem chamados até a
          resolução — sem mensalidade e sem limite de usuários.
        </p>
        <div className="actions">
          <AccessLink />
          <a className="zen-action how-link" href="#como-funciona">
            Como funciona <Icon name="down" />
          </a>
        </div>
        <svg className="mobile-flight" viewBox="0 0 390 82" aria-hidden="true">
          <path
            className="route"
            style={{ strokeWidth: 1.25, strokeDasharray: "5 6" }}
            d="M69 83C108 30 201 25 191 57C182 83 143 55 169 43C197 30 239 81 284 45"
          />
          <use
            className="paper"
            href="#plane"
            transform="translate(261 21) rotate(-7) scale(.39)"
          />
        </svg>
      </div>
      <figure className="frame">
        <div className="browser">
          <Preview view="dashboard" />
        </div>
      </figure>
    </section>
  );
}
