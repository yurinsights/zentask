// Run pnpm build first. Requires Docker, Chromium (Edge on Windows) and OpenSSL 3.
import { execFileSync, spawn } from "node:child_process";
import { readFileSync, mkdtempSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { hashPassword } from "better-auth/crypto";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { checkConcurrency, checkPages, seedPages } from "./tickets.mjs";
import { checkDatabase } from "./database.mjs";
import { checkFirstAccess } from "./first-access.mjs";
import roles from "../../src/types/roles.ts";
const { ROLES } = roles;
const run = (cmd, ...args) =>
  execFileSync(cmd, args, { windowsHide: true, encoding: "utf8" }).trim();
const dir = mkdtempSync(resolve(tmpdir(), "zentask-test-"));
const key = resolve(dir, "key.pem"),
  cert = resolve(dir, "cert.pem");
const password = randomUUID();
const origin = "http://127.0.0.1:34987";
let id, sql, server, browser, page, ca, url;
async function provision() {
  run(
    process.env.OPENSSL_BIN ||
      (process.platform === "win32"
        ? "C:/Program Files/Git/usr/bin/openssl.exe"
        : "openssl"),
    "req",
    "-x509",
    "-newkey",
    "rsa:2048",
    "-noenc",
    "-days",
    "1",
    "-subj",
    "/CN=localhost",
    "-addext",
    "subjectAltName=IP:127.0.0.1,DNS:localhost",
    "-keyout",
    key,
    "-out",
    cert,
    "-batch",
  );
  ca = readFileSync(cert, "utf8");
  id = run(
    "docker",
    "run",
    "-d",
    "--rm",
    "--tmpfs",
    "/var/lib/postgresql/data",
    "-e",
    "POSTGRES_PASSWORD=" + password,
    "-p",
    "127.0.0.1::5432",
    "-v",
    dir + ":/tls:ro",
    "postgres:16-alpine",
    "sh",
    "-ec",
    // The host's private mkdtemp directory is inaccessible after dropping privileges on Linux.
    "cp /tls/key.pem /tls/cert.pem /tmp/ && chmod 600 /tmp/key.pem /tmp/cert.pem && chown postgres /tmp/key.pem /tmp/cert.pem && exec docker-entrypoint.sh postgres -c shared_preload_libraries=pg_stat_statements -c ssl=on -c ssl_cert_file=/tmp/cert.pem -c ssl_key_file=/tmp/key.pem",
  );
  const port = run("docker", "port", id, "5432/tcp").split(":").at(-1);
  url = "postgres://postgres:" + password + "@127.0.0.1:" + port + "/postgres";
  sql = postgres(url, {
    ssl: { ca, rejectUnauthorized: true },
    onnotice: () => {},
    connect_timeout: 3,
  });
  for (let i = 0; i < 40; i++) {
    try {
      await sql`select 1`;
      break;
    } catch (e) {
      if (i === 39) throw e;
      await pause(500);
    }
  }
  await sql`CREATE EXTENSION pg_stat_statements`;
  await checkDatabase(sql, url, ca);
  const db = drizzle(sql);
  for (let i = 0; i < 2; i++)
    await migrate(db, { migrationsFolder: "drizzle" });
  await seed(sql, password);
  await sql`insert into "user"(id,name,email,company_id,role_id,job_role_id,sector_id,is_active)
    values(${randomUUID()},'Teste de acesso','access@example.com','beta','USER','beta','beta',false)`;
  await seedPages(sql);
  await checkConcurrency(sql);
}

async function seed(sql, password) {
  const hash = await hashPassword(password);
  for (const [role, keys] of Object.entries(ROLES)) {
    await sql`insert into role(id,name) values(${role},${role.toLowerCase()})`;
    for (const k of keys) {
      await sql`insert into permission(id,key) values(${k},${k}) on conflict do nothing`;
      await sql`insert into role_permission(role_id,permission_id) values(${role},${k})`;
    }
  }
  for (const c of ["alpha", "beta"]) {
    await sql`insert into company(id,name,slug) values(${c},${c},${c})`;
    await sql`insert into job_role(id,name,company_id) values(${c},'Job',${c})`;
    await sql`insert into sector(id,name,company_id) values(${c},'Support',${c})`;
    for (const role of Object.keys(ROLES)) {
      const u = c + role.toLowerCase();
      await sql`insert into "user"(id,name,email,email_verified,company_id,role_id,job_role_id,sector_id) values(${u},${u},${u + "@example.com"},true,${c},${role},${c},${c})`;
      await sql`insert into account(id,provider_id,user_id,account_id,password) values(${u},'credential',${u},${u},${hash})`;
      await sql`insert into ticket(id,ticket_number,title,description,status,priority,company_id,sector_id,created_by_id) values(${u},${u},${"Case-" + u},'test','OPEN','low',${c},${c},${u})`;
    }
  }
}

async function checkReportDates(page, visit) {
  const exportButton = page.getByRole("button", { name: "Exportar CSV" });
  const period = page.getByRole("combobox", { name: "Período" });
  async function verifyCsv(from, to) {
    // During navigation Next can retain the previous report in a hidden tree.
    await page.getByText(`Período de ${from} até ${to}`, { exact: true })
      .filter({ visible: true }).waitFor();
    const [file] = await Promise.all([page.waitForEvent("download"), exportButton.click()]);
    assert.equal(file.suggestedFilename(), `relatorio-zentask-${from}_${to}.csv`);
    const csv = readFileSync(await file.path(), "utf8");
    assert.ok(csv.split("\r\n")[0].includes(`${from} a ${to}`));
    await file.delete();
  }
  const day = "2019-12-31";
  await page.getByLabel("Data final").fill(day);
  await page.waitForURL(url => url.searchParams.get("to") === day);
  assert.equal(new URL(page.url()).searchParams.get("from"), day);
  await verifyCsv(day, day);
  await page.reload({ waitUntil: "domcontentloaded" });
  await verifyCsv(day, day);
  await page.getByLabel("Data inicial").filter({ visible: true }).fill("2020-01-01");
  await page.getByText(/A data inicial deve ser/).waitFor();
  assert.ok(await exportButton.isDisabled());
  await period.click();
  await page.getByRole("option", { name: "Últimos 7 dias" }).click();
  await page.waitForURL(url => url.searchParams.get("period") === "7d");
  const query = new URL(page.url()).searchParams;
  assert.equal(query.has("from") || query.has("to"), false);
  assert.equal(query.get("priority"), "low");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format();
  const start = new Date(today + "T00:00:00Z");
  start.setUTCDate(start.getUTCDate() - 6);
  const from = start.toISOString().slice(0, 10);
  await verifyCsv(from, today);
  await period.click();
  await page.getByRole("option", { name: "Personalizado" }).click();
  await page.waitForURL(url => url.searchParams.get("from") === from && url.searchParams.get("to") === today);
  await verifyCsv(from, today);
  await visit("/alpha/reports?period=custom&from=2026-02-30&to=2026-03-01");
  await page.getByText(/Informe uma data inicial/).waitFor();
  assert.equal(await exportButton.count(), 0);
  console.log("PASS report dates, URL, validation and CSV");
}

async function startServer() {
  server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "34987",
    ],
    {
      windowsHide: true,
      stdio: "inherit",
      env: {
        ...process.env,
        DATABASE_URL: url,
        DATABASE_CA_CERT: ca,
        BETTER_AUTH_SECRET: randomUUID(),
        BETTER_AUTH_URL: origin,
        NEXT_PUBLIC_APP_URL: origin,
        RESEND_API_KEY: "disabled",
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  );
  for (let i = 0; i < 40; i++) {
    if (server.exitCode !== null) throw Error("Next exited");
    try {
      if ((await fetch(origin + "/authentication")).ok) {
        assert.equal(server.exitCode, null);
        return;
      }
    } catch (error) {
      if (i === 39) throw error;
    }
    await pause(500);
  }
  throw Error("Next did not respond successfully on " + origin);
}

try {
  await provision();
  await startServer();
  browser = await chromium.launch({
    channel: process.platform === "win32" ? "msedge" : undefined,
    headless: true,
  });
  const list = "/tickets/all-tickets";
  for (const c of ["alpha", "beta"]) {
    for (const role of ["admin", "technician", "user"]) {
      const ctx = await browser.newContext({ baseURL: origin });
      await ctx.route("**/*", (route) =>
        new URL(route.request().url()).origin === origin
          ? route.continue()
          : route.abort(),
      );
      page = await ctx.newPage();
      page.setDefaultTimeout(20000);
      const visit = (path, waitUntil = "domcontentloaded") =>
        page.goto(path, { waitUntil, timeout: 35000 });
      page.on("pageerror", (e) =>
        console.error(page.url(), e.message.slice(0, 34)),
      );
      if (c === "alpha" && role === "admin") {
        await visit("/rota-inexistente");
        await page.getByRole("heading", { name: "Página não encontrada" }).waitFor();
        await visit("/");
        const links = await page.locator("a[href]").evaluateAll(anchors =>
          anchors.map(a => a.getAttribute("href")).filter(href =>
            href.startsWith("#") ? !document.getElementById(href.slice(1))
              : href.startsWith("/") && href !== "/authentication"));
        assert.deepEqual(links, []);
        await page.locator('a[href="/authentication"]:visible').first().click();
        await page.waitForURL(origin + "/authentication");
      } else {
        await visit("/authentication");
      }
      await page.waitForLoadState("networkidle");
      const login = async (pw) => {
        await page.locator("input[name=email]").fill(c + role + "@example.com");
        await page.locator("input[name=password]").fill(pw);
        const [response] = await Promise.all([
          page.waitForResponse(
            (r) =>
              r.request().method() === "POST" &&
              r.url() === origin + "/authentication",
          ),
          page.locator("button[type=submit]").click(),
        ]);
        assert.ok(response.status() < 400, "Falha na ação de login");
      };
      if (c === "alpha" && role === "admin") {
        await login("wrongpassword");
        await page
          .getByText(/senha inválidos/i)
          .first()
          .waitFor();
      }
      await login(password);
      const home = "/" + c + (role === "user" ? list : "/dashboard");
      await page.waitForURL(origin + home, { waitUntil: "domcontentloaded" });
      await page.getByRole("button", { name: "Menu da conta" }).first().waitFor();
      assert.equal(await page.locator('a[href$="/settings"]').count(), 0);
      if (role === "user") {
        await page.getByText("Meus chamados", { exact: true }).first().waitFor();
        assert.equal(await page.locator('a[href$="/dashboard"]').count(), 0);
      }
      if (role !== "admin") {
        assert.equal(await page.locator('a[href*="/management/"]').count(), 0);
      }
      if (c === "alpha") {
        await visit("/authentication");
        await page.waitForURL(origin + home);
        const commands = page.getByRole("button", { name: "Abrir comandos" });
        await commands.focus();
        await page.keyboard.press("Control+k");
        const search = page.getByRole("combobox", { name: "Buscar páginas e ações" });
        await search.waitFor();
        await search.fill("inexistente");
        await page.getByText(/Nenhum resultado para/).waitFor();
        await search.fill("");
        await search.press("ArrowDown");
        await search.press("Escape");
        await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Abrir comandos");
        await page.keyboard.press("Control+k");
        await search.fill("chamados");
        await search.press("Enter");
        await page.waitForURL(origin + "/" + c + list);
        await page.getByRole("button", { name: "Menu da conta" }).click();
        await page.getByRole("menuitem", { name: "Sair da conta" }).click();
        await page.getByRole("button", { name: "Sair", exact: true }).click();
        await page.waitForURL(origin + "/authentication");
        await page.waitForLoadState("networkidle");
        await login(password);
        await page.waitForURL(origin + home);
      }
      assert.ok(
        (await ctx.cookies()).some(
          (cookie) => cookie.httpOnly && cookie.name.includes("session_token"),
        ),
      );
      const check = async (limited) => {
        await visit("/" + c + list);
        await page
          .getByText("Case-" + c + role, { exact: true })
          .first()
          .waitFor();
        const body = await page.innerText("body");
        for (const company of ["alpha", "beta"])
          for (const owner of ["user", "admin", "technician"]) {
            assert.equal(
              body.includes("Case-" + company + owner),
              company === c && (!limited || owner === role),
              c + role + " viewing " + company + owner,
            );
          }
      };
      await check(role === "user");
      if (role === "admin" && c === "beta") {
        await visit("/beta/management/collaborators");
        const row = page.getByRole("row").filter({ hasText: "access@example.com" });
        for (const label of ["Reativar", "Desativar"]) {
          await row.getByRole("button", { name: "Ações de Teste de acesso" }).click();
          await page.getByRole("menuitem", { name: label }).click();
          await page.getByRole("alertdialog").getByRole("button", { name: label }).click();
          await row.getByText(label === "Reativar" ? "Ativado" : "Inativado", { exact: true }).waitFor();
        }
        console.log("PASS collaborator access");
        // Only the disposable database created in provision() is used here.
        await sql`ALTER TABLE ticket RENAME TO ticket_during_outage`;
        try {
          await visit("/beta/management/sectors?page=13");
          await page.getByRole("button", { name: "Tentar novamente" }).waitFor();
          await page.getByRole("button", { name: "Menu da conta" }).waitFor();
        } finally {
          await sql`ALTER TABLE ticket_during_outage RENAME TO ticket`;
        }
        await page.getByRole("button", { name: "Tentar novamente" }).click();
        await page.getByRole("row").filter({ hasText: "Support" }).waitFor();
        console.log("PASS error boundary and retry");
        await checkFirstAccess(browser, page, origin, c);
      }
      if (role !== "admin") {
        await visit("/" + c + "/management/collaborators");
        await page.waitForURL(origin + home, { waitUntil: "domcontentloaded" });
      }
      if (role === "admin" && c === "alpha") {
        // Wait for streamed content to settle before inspecting tables and cards.
        await checkPages(page, path => visit(path, "networkidle"));
        const sectors = "/alpha/management/sectors";
        await visit(sectors + "/create");
        const field = page.getByLabel("Nome do setor");
        const submit = page.locator('form button[type="submit"]');
        await field.fill("X");
        await submit.click();
        await page.getByText(/nome do setor deve ter ao menos/).waitFor();
        await field.fill("Support");
        await submit.click();
        await page.getByText("Já existe um setor com esse nome.", { exact: true }).first().waitFor();
        assert.equal(await field.inputValue(), "Support");
        assert.equal(page.url(), origin + sectors + "/create");
        await field.fill("Novo setor");
        await submit.click();
        await page.waitForURL(origin + sectors);
        console.log("PASS duplicate sector and retry");
      }
      if (role === "admin" && c === "alpha") {
        for (const [query, label, badge] of [
          ["yearly", "Anual", "Ano atual"],
          ["invalid", "Mensal", "Mês atual"],
          ["yearly&filter=monthly", "Mensal", "Mês atual"],
        ]) {
          await visit("/alpha/dashboard?filter=" + query);
          const active = page.getByRole("link", { name: label, exact: true });
          await active.waitFor();
          assert.equal(await active.getAttribute("aria-current"), "page");
          await page.getByText(badge, { exact: true }).first().waitFor();
        }
      }
      if (role === "admin") {
        const report = "/" + c + "/reports?period=custom&from=2019-12-31&to=2020-01-31";
        const summaryCalls = async () => {
          const [row] = await sql`
            SELECT coalesce(sum(calls), 0)::int AS calls FROM pg_stat_statements
            WHERE query ILIKE '%percentile_cont%' AND query ILIKE '%ticket%'
          `;
          return row.calls;
        };
        let firstCsv;
        for (const priority of ["low", "high", "low"]) {
          const before = await summaryCalls();
          const start = performance.now();
          await visit(report + "&priority=" + priority);
          const exportButton = page.getByRole("button", { name: "Exportar CSV" });
          await exportButton.waitFor();
          const elapsed = Math.round(performance.now() - start);
          const calls = await summaryCalls() - before;
          const repeated = priority === "low" && firstCsv !== undefined;
          console.log("report", { c, priority, repeated, elapsed, calls });
          assert.equal(calls, repeated ? 0 : 1);
          const [download] = await Promise.all([
            page.waitForEvent("download"),
            exportButton.click(),
          ]);
          const csv = readFileSync(await download.path(), "utf8");
          if (repeated) assert.equal(csv, firstCsv);
          if (priority === "low") firstCsv = csv;
          const totals = csv.split("\r\n")[4].split(";").map(cell => Number(cell.replaceAll('"', "")));
          const hasFixtures = c === "alpha" && priority === "low";
          assert.equal(totals[0], hasFixtures ? 248 : 0);
          assert.equal(totals[3], hasFixtures ? 51 : 0);
          await download.delete();
        }
        if (c === "alpha") await checkReportDates(page, visit);
        await sql`update "user" set role_id='USER' where id=${c + role}`;
        await check(true);
        await sql`update "user" set role_id='ADMIN' where id=${c + role}`;
      }
      await visit("/" + (c === "alpha" ? "beta" : "alpha") + list);
      await page
        .getByRole("heading", { name: "Página não encontrada" })
        .first()
        .waitFor();
      await page.getByRole("button", { name: "Menu da conta" }).waitFor();
      assert.doesNotMatch(await page.innerText("body"), /Case-/);
      if (role === "user") {
        await sql`update company set is_active=false where id=${c}`;
        await visit("/" + c + list);
        await page.waitForURL(origin + "/inactive", {
          waitUntil: "domcontentloaded",
        });
        await page.getByText("Acesso bloqueado").first().waitFor();
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.getByText("Acesso bloqueado").first().waitFor();
        assert.equal(page.url(), origin + "/inactive");
        await sql`update company set is_active=true where id=${c}`;
      }
      console.log("PASS", c, role);
      await ctx.close();
    }
  }
} catch (e) {
  if (page && !page.isClosed()) console.error(page.url());
  console.error(
    e.message.replaceAll(password, "***").slice(0, 650),
    e.stack
      .split("\n")
      .filter((l) => l.includes("access.mjs"))
      .at(-1),
  );
  process.exitCode = 1;
} finally {
  await browser?.close();
  server?.kill();
  await sql?.end({ timeout: 2 });
  if (id) run("docker", "stop", "-t", "2", id);
  for (const f of [key, cert])
    try {
      unlinkSync(f);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  rmdirSync(dir);
}
