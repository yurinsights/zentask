"use client";

import { useState } from "react";
import { Icon } from "./icons";

type ReportTab = "sla" | "team" | "export";

const agingBuckets = [
  { label: "Até 24h", count: 14, width: "100%", tone: "blue" },
  { label: "1 a 3 dias", count: 11, width: "78%", tone: "teal" },
  { label: "3 a 7 dias", count: 5, width: "36%", tone: "amber" },
  { label: "Mais de 7 dias", count: 2, width: "16%", tone: "coral" },
] as const;

const oldestTickets = [
  {
    number: "#348",
    title: "Falha na rede do escritório",
    sector: "TI",
    priority: "Alta",
    age: "2d 4h",
  },
  {
    number: "#347",
    title: "Troca de lâmpadas na recepção",
    sector: "Manutenção",
    priority: "Média",
    age: "1d 9h",
  },
] as const;

const technicians = [
  { name: "Bianca Prado", assigned: 48, resolved: 41, rate: "85%", avg: "3,4h" },
  { name: "Lucas Rocha", assigned: 42, resolved: 35, rate: "83%", avg: "4,1h" },
  { name: "Sofia Santos", assigned: 39, resolved: 31, rate: "79%", avg: "4,6h" },
  { name: "Felipe Leal", assigned: 35, resolved: 28, rate: "80%", avg: "4,9h" },
] as const;

const csvLines = [
  "numero,setor,prioridade,status,tempo_h",
  "#348,TI,Alta,Aberto,52.0",
  "#343,Manutencao,Media,Em andamento,14.5",
  "#338,Suporte,Baixa,Finalizado,2.4",
  "#337,TI,Alta,Finalizado,3.8",
] as const;

export function ReportsSection() {
  const [tab, setTab] = useState<ReportTab>("sla");

  return (
    <section
      className="reports wrap"
      id="relatorios"
      aria-labelledby="reports-title"
    >
      <div className="reports-grid">
        <div className="reports-stage" data-reveal="">
          <div className="reports-window">
            <div className="reports-bar">
              <div className="reports-head">
                <span className="reports-title">Relatórios</span>
                <span className="reports-period">Últimos 30 dias</span>
              </div>
              <div
                className="reports-tabs"
                role="tablist"
                aria-label="Visualizações de relatório"
              >
                <button
                  type="button"
                  role="tab"
                  id="tab-sla"
                  aria-selected={tab === "sla"}
                  aria-controls="panel-sla"
                  className={tab === "sla" ? "active" : undefined}
                  onClick={() => setTab("sla")}
                >
                  SLA e aging
                </button>
                <button
                  type="button"
                  role="tab"
                  id="tab-team"
                  aria-selected={tab === "team"}
                  aria-controls="panel-team"
                  className={tab === "team" ? "active" : undefined}
                  onClick={() => setTab("team")}
                >
                  Por técnico
                </button>
                <button
                  type="button"
                  role="tab"
                  id="tab-export"
                  aria-selected={tab === "export"}
                  aria-controls="panel-export"
                  className={tab === "export" ? "active" : undefined}
                  onClick={() => setTab("export")}
                >
                  Filtros e CSV
                </button>
              </div>
            </div>

            {tab === "sla" && (
              <div
                className="reports-body"
                role="tabpanel"
                id="panel-sla"
                aria-labelledby="tab-sla"
              >
                <div className="kpi-strip">
                  <div>
                    <span className="kpi-name">Tempo médio</span>
                    <strong className="kpi-value">4,2h</strong>
                  </div>
                  <div>
                    <span className="kpi-name">Mediana (P50)</span>
                    <strong className="kpi-value">2,8h</strong>
                  </div>
                  <div>
                    <span className="kpi-name">Percentil P90</span>
                    <strong className="kpi-value">11,5h</strong>
                  </div>
                </div>

                <div className="aging-box">
                  <div className="mini-head">
                    <span>Aging do backlog</span>
                    <span>32 pendentes</span>
                  </div>
                  <div className="aging-bars">
                    {agingBuckets.map((item) => (
                      <div className="aging-row" key={item.label}>
                        <span className="aging-label">{item.label}</span>
                        <span className="aging-track" aria-hidden="true">
                          <span
                            className={"aging-fill " + item.tone}
                            style={{ width: item.width }}
                          />
                        </span>
                        <span className="aging-count">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="oldest-list">
                  <div className="mini-head">
                    <span>Mais antigos em aberto</span>
                    <span>Triagem</span>
                  </div>
                  {oldestTickets.map((ticket) => (
                    <div className="oldest-row" key={ticket.number}>
                      <div className="oldest-meta">
                        <span className="ticket-code">{ticket.number}</span>
                        <span className="ticket-name">{ticket.title}</span>
                      </div>
                      <div className="oldest-tags">
                        <span className="pill">{ticket.sector}</span>
                        <span className="pill age">{ticket.age}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "team" && (
              <div
                className="reports-body"
                role="tabpanel"
                id="panel-team"
                aria-labelledby="tab-team"
              >
                <div className="mini-head">
                  <span>Desempenho por técnico</span>
                  <span>4 colaboradores ativos</span>
                </div>
                <div className="table-scroll">
                  <table className="mini-table">
                    <thead>
                      <tr>
                        <th scope="col">Técnico</th>
                        <th scope="col" className="num">
                          Atrib.
                        </th>
                        <th scope="col" className="num">
                          Resolv.
                        </th>
                        <th scope="col" className="num">
                          Taxa
                        </th>
                        <th scope="col" className="num">
                          Média
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {technicians.map((tech) => (
                        <tr key={tech.name}>
                          <td>{tech.name}</td>
                          <td className="num">{tech.assigned}</td>
                          <td className="num">{tech.resolved}</td>
                          <td className="num">
                            <span className="rate-pill">{tech.rate}</span>
                          </td>
                          <td className="num">{tech.avg}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "export" && (
              <div
                className="reports-body"
                role="tabpanel"
                id="panel-export"
                aria-labelledby="tab-export"
              >
                <div className="mini-head">
                  <span>Filtros combinados</span>
                  <span>Exportação em CSV</span>
                </div>
                <div className="filter-chips">
                  <span>Período: 30 dias</span>
                  <span>Setor: Todos</span>
                  <span>Prioridade: Alta</span>
                  <span>Técnico: Todos</span>
                </div>
                <div className="csv-box">
                  <div className="csv-bar">
                    <span>relatorio-chamados-30d.csv</span>
                    <span className="csv-badge">
                      <Icon name="download" /> CSV
                    </span>
                  </div>
                  <pre className="csv-code">
                    <code>{csvLines.join("\n")}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        <div data-reveal="">
          <span className="label">Relatórios</span>
          <h2 id="reports-title">Métricas reais do atendimento</h2>
          <p className="section-lead">
            Acompanhe o ritmo da fila sem montar planilhas paralelas. Cada
            indicador é calculado diretamente sobre os chamados da empresa.
          </p>
          <ul className="report-points">
            <li>
              <span className="point-ico">
                <Icon name="clock" />
              </span>
              <div>
                <h3>Tempo de resolução (média, P50 e P90)</h3>
                <p>
                  Compare a mediana e o percentil 90 para enxergar tanto o fluxo
                  comum quanto os atendimentos que travaram na fila.
                </p>
              </div>
            </li>
            <li>
              <span className="point-ico">
                <Icon name="filter" />
              </span>
              <div>
                <h3>Aging de pendências e filtros combinados</h3>
                <p>
                  Recorte por período de 7, 30 ou 90 dias, setor, prioridade ou
                  técnico e liste os chamados abertos há mais tempo.
                </p>
              </div>
            </li>
            <li>
              <span className="point-ico">
                <Icon name="download" />
              </span>
              <div>
                <h3>Resumo pronto em CSV</h3>
                <p>
                  Exporte os dados filtrados em um arquivo limpo para prestar
                  contas à gestão ou cruzar com indicadores internos.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
