import { Icon } from "./icons";

const permissionRows = [
  {
    label: "Abrir e acompanhar chamados",
    user: true,
    tech: true,
    admin: true,
  },
  {
    label: "Visualizar o quadro Kanban",
    user: false,
    tech: true,
    admin: true,
  },
  {
    label: "Atribuir técnicos e editar status",
    user: false,
    tech: true,
    admin: true,
  },
  {
    label: "Concluir e encerrar chamados",
    user: false,
    tech: false,
    admin: true,
  },
  {
    label: "Gerenciar setores, cargos e convites",
    user: false,
    tech: false,
    admin: true,
  },
] as const;

function PermissionCell({ allowed }: { allowed: boolean }) {
  return (
    <td className="perm-cell">
      {allowed ? (
        <span className="perm-yes" aria-label="Permitido">
          <Icon name="check" />
        </span>
      ) : (
        <span className="perm-no" aria-label="Não incluído">
          —
        </span>
      )}
    </td>
  );
}

export function GovernanceSection() {
  return (
    <section
      className="governance"
      id="acesso"
      aria-labelledby="governance-title"
    >
      <div className="wrap">
        <div className="governance-head" data-reveal="">
          <div>
            <span className="label">Acesso e estrutura</span>
            <h2 id="governance-title">
              Cada empresa no seu espaço, cada pessoa no seu papel
            </h2>
          </div>
          <p>
            O ZenTask isola chamados, setores e colaboradores por empresa e
            verifica as permissões de cada papel no servidor antes de executar
            qualquer alteração.
          </p>
        </div>

        <div className="governance-grid" data-reveal="">
          <article className="panel roles-panel">
            <div className="panel-head">
              <span className="mark mark-blue">
                <Icon name="shield" />
              </span>
              <div>
                <h3>Papéis e permissões</h3>
                <p>
                  Três níveis de acesso prontos para separar solicitantes,
                  equipe técnica e administração.
                </p>
              </div>
            </div>

            <div className="table-scroll">
              <table className="roles-table">
                <thead>
                  <tr>
                    <th scope="col">Ação na plataforma</th>
                    <th scope="col" className="perm-col">
                      Colaborador
                    </th>
                    <th scope="col" className="perm-col">
                      Técnico
                    </th>
                    <th scope="col" className="perm-col">
                      Admin
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {permissionRows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <PermissionCell allowed={row.user} />
                      <PermissionCell allowed={row.tech} />
                      <PermissionCell allowed={row.admin} />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <div className="tenant-stack">
            <article className="panel">
              <div className="panel-top">
                <span className="mark mark-teal">
                  <Icon name="layers" />
                </span>
                <h3>Isolamento por empresa</h3>
              </div>
              <p>
                Cada organização opera em um endereço próprio com consultas
                filtradas no banco e numeração sequencial independente.
              </p>
              <div className="slug-list" aria-label="Exemplos de rotas por empresa">
                <div className="slug-row">
                  <span className="slug-path">
                    <Icon name="lock" />
                    /horizonte/dashboard
                  </span>
                  <span className="slug-seq">#001 → #348</span>
                </div>
                <div className="slug-row">
                  <span className="slug-path">
                    <Icon name="lock" />
                    /acme/tickets
                  </span>
                  <span className="slug-seq">#001 → #112</span>
                </div>
              </div>
            </article>

            <article className="panel">
              <div className="panel-top">
                <span className="mark mark-amber">
                  <Icon name="mail" />
                </span>
                <h3>Convites por e‑mail e estrutura</h3>
              </div>
              <p>
                Cadastre setores e cargos, envie convites com token temporário
                e desative contas sem apagar o histórico de atendimentos.
              </p>
              <div className="meta-pills">
                <span>Setores próprios</span>
                <span>Cargos por empresa</span>
                <span>Convite com validade</span>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
