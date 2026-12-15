import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/postgres-js";
import mutations from "../../src/modules/tickets/mutations.ts";
import schema from "../../src/db/schema.ts";
import { eq } from "drizzle-orm";

const { mutateTicket, checkActiveAssignments } = mutations;

export async function seedPages(sql) {
  await sql`insert into sector (id, name, company_id)
    select 's'||n, 'Z'||n, 'alpha' from generate_series(1,10) n`;
  await sql`insert into ticket
    (id,title,description,status,priority,company_id,sector_id,created_by_id,created_at,finished_at)
    select 'fixture-'||n, 'Fixture '||n, 'test',
      (case when n <= 197 then 'OPEN' when n = 198 then 'IN_PROGRESS' else 'DONE' end)::ticket_status,
      'low', 'alpha', 'alpha', 'alphatechnician',
      case when n=198 then timestamp '2019-01-01' else timestamp '2020-01-01' end,
      case when n>198 then timestamp '2020-01-02' end
    from generate_series(1,249) n`;
}

export async function checkPages(page, visit) {
  const list = "/alpha/tickets/all-tickets";
  await visit(list + "?page=9999");
  await page.getByText("26 / 26").waitFor();
  await page
    .getByRole("link", { name: "Meus chamados", exact: true })
    .last()
    .click();
  await page.getByText("1 / 1").waitFor();
  assert.equal(new URL(page.url()).search, "?tab=my");
  await page.getByRole("button", { name: "Alterar responsáveis" }).click();
  await page.getByRole("menuitem", { name: "Atribuir chamado" }).click();
  await page.getByRole("checkbox", { name: /alphatechnician/ }).click();
  await page.getByRole("button", { name: "Confirmar atribuição" }).click();
  await page.getByRole("cell", { name: "alphatechnician", exact: true }).waitFor();
  await visit(list + "?page=2&page=4");
  await page.getByText("1 / 26").waitFor();
  await visit("/alpha/management/sectors");
  const sector = page.getByRole("row").filter({ hasText: "Support" });
  await sector.waitFor();
  assert.deepEqual(
    (await sector.getByRole("cell").allTextContents()).slice(1, 3),
    ["3", "252"],
  );
  await page.getByRole("button", { name: "Próxima página" }).click();
  await page.getByText("2 / 2").waitFor();
  await visit("/alpha/tickets/board");
  await page.getByText("Fixture 198", { exact: true }).waitFor();
  for (const [label, count] of [
    ["Finalizado", 51],
    ["Em aberto", 200],
  ]) {
    const column = page.getByRole("region", { name: label, exact: true });
    await column.getByText("50 de " + count).waitFor();
    for (let n = 50; n < count; n += 50) {
      await column
        .getByRole("button", { name: /Carregar mais/ })
        .press("Enter");
      await column
        .getByText(Math.min(n + 50, count) + " de " + count)
        .waitFor();
    }
    assert.equal(
      new Set(await column.locator("article h3").allTextContents()).size,
      count,
    );
  }
  await page.getByRole("button", { name: "Mover status do chamado" }).click();
  await page.getByRole("menuitem", { name: "Em andamento" }).click();
  const progress = page.getByRole("region", { name: "Em andamento" });
  await progress.getByText("Case-alphaadmin").waitFor();
  await progress.getByText("2 de 2").waitFor();
  await page.getByText("50 de 199").waitFor();
  console.log("PASS pagination, assignment and board status");
}

export async function checkConcurrency(sql) {
  const actor = { id: "betaadmin", companyId: "beta" };
  const db = drizzle(sql);
  const change = (version, fields) =>
    mutateTicket(db, actor, { ticketId: actor.id, version, ...fields });
  await assert.rejects(change(1, { userIds: ["alphatechnician"] }), /ativos/);
  await change(1, { userIds: ["betatechnician", actor.id] });
  await change(2, { userIds: ["betatechnician"] });
  const rows =
    await sql`select user_id from ticket_assignment where ticket_id='betaadmin'`;
  assert.deepEqual(
    rows.map((r) => r.user_id),
    ["betatechnician"],
  );
  const results = await Promise.allSettled([
    change(3, { newStatus: "IN_PROGRESS" }),
    change(3, { newStatus: "DONE" }),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.match(
    results.find((r) => r.status === "rejected").reason.message,
    /mudou/,
  );
  const [ticket] =
    await sql`select status,version from ticket where id='betaadmin'`;
  assert.equal(ticket.version, 4);
  if (ticket.status === "DONE") await change(4, { newStatus: "OPEN" });
  const version = ticket.status === "DONE" ? 5 : 4;
  const deactivate = () =>
    db.transaction(async (tx) => {
      await tx
        .update(schema.userTable)
        .set({ isActive: false })
        .where(eq(schema.userTable.id, "betatechnician"));
      await checkActiveAssignments(tx, "beta", "betatechnician");
    });
  await assert.rejects(deactivate(), /Redistribua/);
  await Promise.all([
    change(version, { newStatus: "DONE" }),
    deactivate().catch((error) => assert.match(error.message, /Redistribua/)),
  ]);
  await deactivate();
  assert.equal(
    (await sql`select * from ticket_assignment where ticket_id='betaadmin'`)
      .length,
    1,
  );
  await assert.rejects(
    change(version + 1, { newStatus: "IN_PROGRESS" }),
    /responsável/,
  );
  await change(version + 1, { newStatus: "OPEN" });
  const [reopened] =
    await sql`select finished_at from ticket where id='betaadmin'`;
  assert.equal(reopened.finished_at, null);
  assert.equal(
    (await sql`select * from ticket_assignment where ticket_id='betaadmin'`)
      .length,
    0,
  );
  await sql`update "user" set is_active=true where id='betatechnician'`;
  console.log("PASS concurrent changes and deactivation");
}
