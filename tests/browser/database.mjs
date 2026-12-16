import workspace from "../../src/db/provision.ts";
import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import tickets from "../../src/modules/tickets/insert-ticket.ts";
import invitations from "../../src/modules/collaborators/invitations.ts";

async function migrateTo0004(db) {
  const folder = mkdtempSync(join(tmpdir(), "zentask-legacy-"));
  try {
    const journal = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8"));
    journal.entries = journal.entries.filter(entry => entry.idx <= 4);
    mkdirSync(join(folder, "meta"));
    writeFileSync(join(folder, "meta/_journal.json"), JSON.stringify(journal));
    for (const { tag } of journal.entries) {
      copyFileSync(join("drizzle", tag + ".sql"), join(folder, tag + ".sql"));
    }
    await migrate(db, { migrationsFolder: folder });
  } finally {
    rmSync(folder, { recursive: true });
  }
}

// Use the temporary container, with a separate database from browser fixtures.
export async function checkDatabase(admin, url, ca) {
  await admin`create database setup_check`;
  const target = new URL("/setup_check", url).href;
  const sql = postgres(target, {
    ssl: { ca, rejectUnauthorized: true },
    onnotice: () => {},
  });
  try {
    const db = drizzle(sql);
    await migrateTo0004(db);
    const owner = {
      email: "owner@example.com", name: "Owner", slug: "test-company",
      company: "Test Company", password: randomUUID(),
    };
    const setup = () => workspace.createWorkspace(db, owner);
    assert.equal(await setup(), true);
    const snapshot = () => sql`
      select u.id, u.company_id, u.sector_id, u.job_role_id, a.password
      from "user" u join account a on a.user_id = u.id
      where u.email = 'owner@example.com' and a.provider_id = 'credential'`;
    const [user] = await snapshot();
    assert.ok(user?.password);
    await sql`insert into ticket
      (id,title,description,status,priority,company_id,sector_id,created_by_id)
      values ('legacy','Histórico','Antes da 0006','OPEN','low',${user.company_id},${user.sector_id},${user.id})`;
    await migrate(db, { migrationsFolder: "drizzle" });
    const [legacy] = await sql`select version from ticket where id = 'legacy'`;
    assert.equal(legacy.version, 1);
    assert.equal(await setup(), false);
    const after = await snapshot();
    assert.equal(after.length, 1);
    assert.equal(after[0].id, user.id);
    assert.ok(after[0].password === user.password);

    const actor = { id: user.id, companyId: user.company_id };
    const numbers = await Promise.all(Array.from({ length: 10 }, (_, i) =>
      tickets.insertTicket(db, actor, {
        sectorId: user.sector_id, title: "Teste " + i,
        description: "Teste concorrente", priority: "low",
      })));
    assert.deepEqual(numbers.sort(), Array.from({ length: 10 }, (_, i) => "TCKT-" + (i + 1)).sort());
    const [{ count }] = await sql`select count(*)::int as count from ticket where id <> 'legacy'`;
    assert.equal(count, 10);

    const [role] = await sql`select id from role where name = 'user'`;
    let token;
    await invitations.issueInvitation(db, actor.companyId, {
      email: "invite@example.com", name: "Convite", sectorId: user.sector_id,
      jobRoleId: user.job_role_id, roleId: role.id,
    }, async (invite) => {
      token = invite.token;
      return "sent";
    });
    assert.ok(token);
    const accept = () => invitations.redeemInvitation(db, {
      token, name: "Convite", password: randomUUID(),
    });
    const results = await Promise.allSettled([accept(), accept()]);
    assert.equal(results.filter(r => r.status === "fulfilled").length, 1);
    assert.match(results.find(r => r.status === "rejected").reason.message, /inválido/);
    console.log("PASS one-time setup, concurrent creation and single invite redemption");
  } finally {
    await sql.end();
  }
}
