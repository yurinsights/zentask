// Run with node --import tsx scripts/measure-reports.mjs. Uses only a disposable local database.
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import reports from "../src/modules/reports/queries/report-data.ts";

const docker = (...args) => execFileSync("docker", args, { encoding: "utf8" }).trim();
const password = randomUUID();
const id = docker("run", "-d", "--rm", "--tmpfs", "/var/lib/postgresql/data",
  "-e", "POSTGRES_PASSWORD=" + password, "-p", "127.0.0.1::5432", "postgres:16-alpine");
const p95 = values => +values.sort((a,b) => a-b)[Math.ceil(values.length * 0.95)-1].toFixed(2);
const filters = { period: "custom", from: "2026-12-01", to: "2026-12-31" };
const concurrency = 4;
let client;
try {
  const port = Number(docker("port", id, "5432/tcp").split(":").at(-1));
  const pending = new Map();
  const connections = new Set();
  const waits = [];
  client = postgres({ host: "127.0.0.1", port, database: "postgres", user: "postgres",
    password, max: 10, ssl: false,
    debug(connection, query) {
      const start = pending.get(query)?.shift();
      if (start === undefined) return;
      connections.add(connection);
      waits.push(performance.now() - start);
    },
  });
  for (let i = 0; i < 60; i++) {
    try { await client`select 1`; break; }
    catch (error) {
      if (i === 59) throw error;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
  }
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  await client.unsafe(`
    insert into company (id,name,slug) values ('a','A','a');
    insert into sector (id,name,company_id) select 's'||n,'Sector '||n,'a' from generate_series(1,20) n;
    insert into role (id,name) values ('r','technician');
    insert into job_role (id,name,company_id) values ('j','Job','a');
    insert into "user" (id,name,email,company_id,sector_id,role_id,job_role_id)
      select 'u'||n,'Tech '||n,n||'@test.com','a','s1','r','j' from generate_series(1,80) n;
    insert into ticket (id,title,description,status,priority,company_id,sector_id,created_by_id,created_at,finished_at)
      select 't'||n,'T'||n,'test',
        (array['OPEN','IN_PROGRESS','DONE','DONE','DONE'])[1+n%5]::ticket_status,
        (array['low','medium','high'])[1+n%3]::ticket_priority,
        'a','s'||(1+n%20),'u1',d,case when n%5>=2 then d+interval '36 hours' end
      from (select n,timestamp '2026-10-01'+n*interval '7 minutes' d from generate_series(1,20000) n) t;
    insert into ticket_assignment (id,user_id,ticket_id)
      select 'a'||n,'u'||(1+n%80),'t'||n from generate_series(1,20000) n;
    analyze;
  `);
  const db = drizzle(client, { logger: { logQuery(query) {
    if (!pending.has(query)) pending.set(query, []);
    pending.get(query).push(performance.now());
  } } });
  async function measure(cases) {
    const stats = cases.map(([name, load]) => ({ name, load, times: [], delays: [], peak: 0 }));
    for (let round = -3; round < 24; round++) {
      for (const stat of stats) {
        waits.length = 0;
        connections.clear();
        await Promise.all(Array.from({ length: concurrency }, async () => {
          const start = performance.now();
          await stat.load();
          if (round >= 0) stat.times.push(performance.now() - start);
        }));
        assert.ok([...pending.values()].every(queue => !queue.length));
        if (round >= 0) {
          stat.delays.push(...waits);
          stat.peak = Math.max(stat.peak, connections.size);
        }
      }
      stats.push(stats.shift());
    }
    for (const { name, times, delays, peak } of stats) {
      console.log(name, { queries: delays.length / times.length,
        connections: peak, dispatchP95: p95(delays), reportP95: p95(times) });
    }
  }
  const cold = () => reports.getReportsData(db, "a", filters);
  const options = (await cold()).filterOptions;
  const reused = () => reports.getReportsData(db, "a", filters, Promise.resolve(options));
  assert.deepEqual((await reused()).filterOptions, options);
  await measure([
    ["cold", cold],
    ["catalog cached", reused],
  ]);
} finally {
  try { await client?.end({ timeout: 2 }); }
  finally { docker("stop", "-t", "2", id); }
}
