import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/postgres-js";
import mutations from "../../src/modules/tickets/mutations.ts";
import schema from "../../src/db/schema.ts";
import { eq } from "drizzle-orm";

const { mutateTicket, checkActiveAssignments } = mutations;

export async function seedPages(sql) {
  await sql`insert into sector (id, name, company_id)
    select gen_random_uuid()::text, 'Z'||n, 'alpha' from generate_series(1,10) n`;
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
  const adminTicket = page.getByRole("row").filter({ hasText: "Case-alphaadmin" });
  const collaborator = (id) => page.getByRole("row").filter({ hasText: id + "@example.com" });
  async function checkCounts(created, adminAssigned, techAssigned) {
    await visit("/alpha/management/collaborators");
    for (const [id, expected] of [
      ["alphaadmin", [created, adminAssigned]],
      ["alphatechnician", [250, techAssigned]],
    ]) {
      const row = collaborator(id);
      const cells = await row.evaluate(node =>
        Array.from(node.querySelectorAll("td"), cell => cell.textContent));
      assert.deepEqual(cells.slice(6, 8).map(Number), expected, id);
    }
  }
  await checkCounts(1, 0, 0);
  await visit(list + "?page=9999");
  await page.getByText("26 / 26").filter({ visible: true }).waitFor();
  await page
    .getByRole("link", { name: "Meus chamados", exact: true })
    .last()
    .click();
  await page.getByText("1 / 1").filter({ visible: true }).waitFor();
  assert.equal(new URL(page.url()).search, "?tab=my");
  await page.getByRole("button", { name: "Alterar responsáveis" }).click();
  await page.getByRole("menuitem", { name: "Atribuir chamado" }).click();
  await page.getByRole("checkbox", { name: /alphatechnician/ }).click();
  await page.getByRole("checkbox", { name: /alphaadmin/ }).click();
  await page.getByRole("button", { name: "Confirmar atribuição" }).click();
  await adminTicket.getByRole("cell", { name: /alphaadmin.*alphatechnician|alphatechnician.*alphaadmin/ }).waitFor();
  await checkCounts(1, 1, 1);
  await visit(list + "?page=2&page=4");
  await page.getByText("1 / 26").filter({ visible: true }).waitFor();
  await visit("/alpha/management/sectors");
  const sector = page.getByRole("row").filter({ hasText: "Support" });
  await sector.waitFor();
  assert.deepEqual(
    (await sector.getByRole("cell").allTextContents()).slice(1, 3),
    ["3", "252"],
  );
  await page.getByRole("button", { name: "Próxima página" }).click();
  await page.getByText("2 / 2").filter({ visible: true }).waitFor();
  await visit("/alpha/tickets/board");
  await page.getByRole("heading", { name: "Fixture 198", exact: true }).waitFor();
  for (const [label, count] of [
    ["Finalizado", 51],
    ["Em aberto", 200],
  ]) {
    const column = page.getByRole("region", { name: label, exact: true });
    await column.getByText("50 de " + count).waitFor();
    for (let n = 50; n < count; n += 50) {
      await column
        .getByRole("button", { name: /Carregar mais/, disabled: false })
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
  const openCard = page.getByRole("button", { name: "Abrir chamado Case-alphaadmin" });
  await openCard.press("Enter");
  await page.getByRole("dialog").getByText("Case-alphaadmin").first().waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "Mover status do chamado" }).click();
  await page.getByRole("menuitem", { name: "Em andamento" }).click();
  const progress = page.getByRole("region", { name: "Em andamento" });
  await progress.getByText("Case-alphaadmin").waitFor();
  await progress.getByText("2 de 2").waitFor();
  await page.getByText("50 de 199").waitFor();
  const card = page.getByRole("article").filter({ hasText: "Case-alphaadmin" });
  await card.getByTitle("alphatechnician", { exact: true }).waitFor();
  await card.getByTitle("alphaadmin", { exact: true }).waitFor();
  await visit(list);
  await adminTicket.getByText(/alphatechnician/).waitFor();
  await checkCounts(1, 1, 1);
  await collaborator("alphatechnician").getByRole("button").click();
  await page.getByRole("menuitem", { name: "Editar" }).click();
  await page.getByRole("dialog").getByLabel("Nome").fill("Técnico Alpha");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await collaborator("alphatechnician").getByText("Técnico Alpha").waitFor();
  await visit("/alpha/tickets/board");
  await card.getByTitle("Técnico Alpha", { exact: true }).waitFor();
  await visit(list);
  await adminTicket.getByText(/Técnico Alpha/).waitFor();
  await adminTicket.getByRole("button", { name: "Alterar responsáveis" }).click();
  await page.getByRole("menuitem", { name: "Atribuir chamado" }).click();
  const admin = page.getByRole("checkbox", { name: /alphaadmin/ });
  assert.ok(await admin.isChecked());
  assert.ok(await page.getByRole("checkbox", { name: /Técnico Alpha/ }).isChecked());
  await admin.click();
  await page.getByRole("button", { name: "Confirmar atribuição" }).click();
  await adminTicket.getByRole("cell", { name: "Técnico Alpha", exact: true }).waitFor();
  await checkCounts(1, 0, 1);
  await visit("/alpha/tickets/new");
  await page.getByRole("combobox").first().click();
  await page.getByRole("option", { name: "Z1", exact: true }).click();
  await page.getByRole("combobox").last().click();
  await page.getByRole("option", { name: "Baixa" }).click();
  await page.getByLabel("Título", { exact: true }).fill("Chamado de teste");
  await page.getByLabel("Descrição", { exact: true }).fill("Teste de contagem por autor");
  await page.getByRole("button", { name: "Criar chamado", exact: true }).click();
  await page.getByRole("row").filter({ hasText: "Chamado de teste" }).waitFor();
  await checkCounts(2, 0, 1);
  await visit("/alpha/tickets/board");
  await page.getByRole("heading", { name: "Chamado de teste", exact: true }).waitFor();
  console.log("PASS pagination, warm caches, multiple assignees, status, rename and creation");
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
  const result = await change(version + 1, { newStatus: "OPEN" });
  assert.equal(result.assignmentsChanged, true);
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
