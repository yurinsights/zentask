import { Icon } from "./icons";
import { repositoryUrl } from "./navigation";
import { Preview } from "./preview";

export function FeaturesSection() {
  return (
    <section
      className="features wrap"
      id="funcionalidades"
      aria-labelledby="features-title"
    >
      <div className="center" data-reveal="">
        <span className="label">Funcionalidades</span>
        <h2 id="features-title">Da solicitação à análise</h2>
      </div>
      <div className="cards" data-reveal="">
        <article className="card">
          <span className="mark">
            <Icon name="ticket" />
          </span>
          <h3>Chamados</h3>
          <p>
            Organize os chamados por setor e prioridade. Acompanhe o andamento
            em lista ou no quadro Kanban.
          </p>
        </article>
        <article className="card">
          <span className="mark">
            <Icon name="grid" />
          </span>
          <h3>Dashboard</h3>
          <p>
            Compare o volume de chamados, o tempo de resolução e a carga por
            setor nas visões mensal e anual.
          </p>
        </article>
        <article className="card">
          <span className="mark">
            <Icon name="chart" />
          </span>
          <h3>Relatórios</h3>
          <p>
            Analise o desempenho por técnico e veja há quanto tempo cada chamado
            está pendente. Exporte o resumo em CSV.
          </p>
        </article>
        <article className="card">
          <span className="mark">
            <Icon name="building" />
          </span>
          <h3>Gestão da empresa</h3>
          <p>
            Cadastre setores e cargos, convide colaboradores por e‑mail e defina
            papéis e permissões de acesso.
          </p>
        </article>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section className="how" id="como-funciona" aria-labelledby="how-title">
      <div className="wrap how-grid">
        <div data-reveal="">
          <span className="label">Como funciona</span>
          <h2 id="how-title">O caminho de um chamado</h2>
          <ol className="steps">
            <li>
              <h3>Abra um chamado</h3>
              <p>
                O colaborador escolhe o setor e define a prioridade da
                solicitação como baixa, média ou alta.
              </p>
            </li>
            <li>
              <h3>Defina o responsável</h3>
              <p>
                A equipe escolhe quem vai atender o chamado e acompanha o
                andamento pela lista ou pelo Kanban.
              </p>
            </li>
            <li>
              <h3>Acompanhe a resolução</h3>
              <p>
                Depois de concluir o chamado, a equipe pode analisar o tempo de
                resolução nos relatórios.
              </p>
            </li>
          </ol>
        </div>
        <figure className="kanban" data-reveal="">
          <Preview view="kanban" />
        </figure>
      </div>
    </section>
  );
}

export function TeamsSection() {
  return (
    <section
      className="audience wrap"
      id="para-quem"
      aria-labelledby="teams-title"
    >
      <div className="center" data-reveal="">
        <span className="label">Equipes</span>
        <h2 id="teams-title">Para quem é o ZenTask?</h2>
      </div>
      <div className="teams" data-reveal="">
        <article>
          <Icon name="monitor" />
          <h3>TI</h3>
          <p>
            Organize pedidos de acesso e chamados de rede por prioridade e
            acompanhe quem está cuidando de cada um.
          </p>
        </article>
        <article>
          <Icon name="tool" />
          <h3>Manutenção</h3>
          <p>
            Distribua solicitações de reparo entre os técnicos e veja no quadro
            quais ainda estão em andamento.
          </p>
        </article>
        <article>
          <Icon name="headset" />
          <h3>Suporte</h3>
          <p>
            Acompanhe os pedidos dos colaboradores, identifique pendências
            antigas e analise o tempo de resolução.
          </p>
        </article>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section
      className="wrap faq"
      id="faq"
      aria-labelledby="faq-title"
      data-reveal=""
    >
      <div>
        <span className="label">FAQ</span>
        <h2 id="faq-title">Perguntas frequentes</h2>
      </div>
      <div>
        <details>
          <summary>
            O ZenTask é open source?
            <Icon name="plus" />
          </summary>
          <p>
            Sim. O código-fonte está disponível no{" "}
            <a className="source-link" href={repositoryUrl}>
              GitHub
            </a>
            , onde você pode consultar as instruções de instalação, relatar
            problemas e sugerir melhorias.
          </p>
        </details>
        <details>
          <summary>
            Cada empresa tem seu próprio espaço?
            <Icon name="plus" />
          </summary>
          <p>
            Sim. Cada empresa tem um espaço próprio, identificado por um nome
            único na URL, chamado de <em>slug</em>. A numeração dos chamados
            também é própria de cada empresa.
          </p>
        </details>
        <details>
          <summary>
            Quais são os status de um chamado?
            <Icon name="plus" />
          </summary>
          <p>
            Um chamado pode estar aberto, em andamento ou concluído. Você pode
            acompanhar esses status em lista ou no quadro Kanban.
          </p>
        </details>
        <details>
          <summary>
            Como posso filtrar e exportar os relatórios?
            <Icon name="plus" />
          </summary>
          <p>
            Use os filtros de período, setor, prioridade e técnico para
            selecionar os dados que deseja analisar. O resumo pode ser exportado
            em CSV.
          </p>
        </details>
        <details>
          <summary>
            Como gerenciar o acesso dos colaboradores?
            <Icon name="plus" />
          </summary>
          <p>
            Na gestão da empresa, você pode enviar convites por e‑mail, definir
            papéis e permissões de acesso, editar os dados dos colaboradores e
            desativar cadastros.
          </p>
        </details>
      </div>
    </section>
  );
}
