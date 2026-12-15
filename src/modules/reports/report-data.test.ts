import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { getReportsData } from "./queries/report-data";
import { reportCsv } from "./report-csv";
import { parseReportFilters } from "./filters";

test("períodos predefinidos incluem hoje em São Paulo e descartam limites antigos", () => {
  const now = new Date("2027-01-01T02:59:59Z");
  for (const [period, from] of [["7d", "2026-12-25"], ["30d", "2026-12-02"], ["90d", "2026-10-03"]]) {
    const result = parseReportFilters({ period, from: "invalid", to: "2020-01-01" }, now);
    assert.ok("filters" in result);
    assert.equal(result.filters.from, from);
    assert.equal(result.filters.to, "2026-12-31");
  }
  const next = parseReportFilters({ period: "7d" }, new Date("2027-01-01T03:00:00Z"));
  assert.ok("filters" in next);
  assert.equal(next.filters.to, "2027-01-01");
});

test("datas personalizadas precisam existir, ser únicas e estar em ordem", () => {
  const day = "2024-02-29";
  for (const from of [undefined, "", "2023-02-29", "2024-04-31", "2024-03-01", [day, day]]) {
    assert.ok("error" in parseReportFilters({ period: "custom", from, to: day }));
  }
  assert.ok("filters" in parseReportFilters({ period: "custom", from: day, to: day }));
});
import { dashboardPeriod, getTimelineData } from "@/modules/dashboard/queries/dashboard-timeline";

test("dashboard normaliza o filtro e muda o período à meia-noite de São Paulo", () => {
  const before = new Date("2027-01-01T02:59:59.999Z");
  const after = new Date("2027-01-01T03:00:00Z");
  for (const raw of [undefined, "", "monthly", "invalid", ["yearly", "yearly"]]) {
    assert.deepEqual(dashboardPeriod(raw, before), { filter: "monthly", start: "2026-12-01" });
  }
  assert.deepEqual(dashboardPeriod("yearly", before), { filter: "yearly", start: "2026-01-01" });
  assert.equal(dashboardPeriod("monthly", after).start, "2027-01-01");
  assert.equal(dashboardPeriod("yearly", after).start, "2027-01-01");
});

test("conclusão em outro mês, vários responsáveis e reabertura", async (t) => {
  const client = new PGlite();
  t.after(() => client.close());
  const db = drizzle(client);
  for (const file of readdirSync("drizzle").filter(f => f.endsWith(".sql")).sort()) {
    await client.exec(readFileSync("drizzle/" + file, "utf8"));
  }
  await client.exec(`
    INSERT INTO company (id,name,slug) VALUES ('a','A','a');
    INSERT INTO sector (id,name,company_id) VALUES ('s','S','a');
    INSERT INTO role (id,name) VALUES ('r','technician');
    INSERT INTO job_role (id,name,company_id) VALUES ('j','Job','a');
    INSERT INTO "user" (id,name,email,company_id,sector_id,role_id,job_role_id)
      VALUES ('u','U','u@test.com','a','s','r','j'), ('v','V','v@test.com','a','s','r','j');
    INSERT INTO ticket (id,title,description,status,priority,company_id,sector_id,created_by_id,created_at,finished_at)
      VALUES ('t','T','Test','DONE','low','a','s','u','2026-12-01 02:00','2026-12-01 04:00');
    INSERT INTO ticket_assignment (id,user_id,ticket_id) VALUES ('1','u','t'),('2','v','t');
  `);
  const december = () => getReportsData(db, "a", {
    period: "custom", from: "2026-12-01", to: "2026-12-31",
  });
  const data = await december();
  const single = await getReportsData(db, "a", {
    period: "custom", from: "2026-12-01", to: "2026-12-01",
  });
  assert.equal(single.summary.totalCreated, 0);
  assert.equal(single.summary.totalResolved, 1);
  assert.equal(single.summary.deltas.totalCreatedPct, -100);
  assert.ok(reportCsv(single).includes("2026-12-01 a 2026-12-01"));
  const now = new Date("2026-12-31T15:00:00Z");
  assert.deepEqual(await getTimelineData(db, "a", dashboardPeriod("monthly", now)), data.timeline);
  assert.deepEqual(await getTimelineData(db, "a", dashboardPeriod("yearly", now)), [
    { date: "2026-11", created: 1, resolved: 0 },
    { date: "2026-12", created: 0, resolved: 1 },
  ]);
  assert.equal(data.summary.totalCreated, 0);
  assert.deepEqual(data.statuses, []);
  assert.deepEqual(data.priorities, []);
  assert.equal(data.summary.totalResolved, 1);
  assert.equal(data.summary.deltas.totalCreatedPct, -100);
  assert.equal(data.summary.avgResolutionHours, 2);
  assert.equal(data.resolutionTrend[0].avgHours, 2);
  assert.deepEqual(data.timeline, [{ date: "2026-12-01", created: 0, resolved: 1 }]);
  assert.equal(data.technicians.length, 2);
  for (const tech of data.technicians) {
    assert.equal(tech.resolved, 1);
    assert.equal(tech.resolutionRate, null);
  }
  assert.ok(reportCsv(data).includes('"0";"0";"0";"1";"2";"2";"2"'));
  const november = await getReportsData(db, "a", {
    period: "custom", from: "2026-11-01", to: "2026-11-30",
  });
  assert.equal(november.summary.totalResolved, 0);
  assert.deepEqual(await getTimelineData(db, "a", dashboardPeriod("monthly", new Date("2026-12-01T02:59Z"))), november.timeline);
  assert.equal(november.sectors[0].done, 1);
  assert.deepEqual(november.statuses, [{ status: "DONE", count: 1 }]);
  assert.deepEqual(november.priorities, [{ priority: "low", count: 1 }]);
  const withCatalog = await getReportsData(db, "a", {
    period: "custom", from: "2026-11-01", to: "2026-11-30",
  }, Promise.resolve(data.filterOptions));
  assert.deepEqual(withCatalog, november);
  assert.equal(november.technicians[0].resolutionRate, 100);
  await client.exec("UPDATE ticket SET status='OPEN', finished_at=NULL");
  const reopened = await december();
  assert.equal(reopened.summary.totalResolved, 0);
  assert.equal(reopened.oldestTickets.length, 1);
  assert.deepEqual(reopened.timeline, []);
});
