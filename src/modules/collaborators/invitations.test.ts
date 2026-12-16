import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { accountTable, inviteTable, userTable } from "@/db/schema";
import { issueInvitation, redeemInvitation } from "./invitations";

test("convites únicos, reenvio e falhas de entrega em PostgreSQL descartável", async (t) => {
  const client = new PGlite();
  t.after(() => client.close());
  const db = drizzle(client);
  for (const file of readdirSync("drizzle").filter(f => f.endsWith(".sql")).sort()) {
    if (file === "0005_invite_delivery.sql") {
      await client.exec(`
        INSERT INTO company (id, name, slug) VALUES ('a','A','a'), ('b','B','b');
        INSERT INTO role (id, name) VALUES ('r','Role');
        INSERT INTO job_role (id, name, company_id) VALUES ('j','Job','a'), ('k','Job','b');
        INSERT INTO invite (id,email,company_id,role_id,job_role_id,token,expires_at,created_at)
        VALUES ('old',' X@test.com ','a','r','j','old',now()+interval '1 day',now()-interval '1 hour'),
               ('new','x@test.com','a','r','j','new',now()+interval '1 day',now()),
               ('other','x@test.com','b','r','k','other',now()+interval '1 day',now()),
               ('expired','expired@test.com','a','r','j','expired',now()-interval '1 day',now()-interval '3 days'),
               ('accepted','x@test.com','a','r','j','accepted',now()-interval '1 day',now()-interval '3 days');
        UPDATE invite SET accepted_at = now()-interval '2 days' WHERE id = 'accepted';
      `);
    }
    await client.exec(readFileSync("drizzle/" + file, "utf8"));
  }
  const rows = () => db.select().from(inviteTable);
  const active = async () => (await rows()).filter(row => !row.cancelledAt && !row.acceptedAt);
  const migrated = await rows();
  assert.equal(migrated.length, 5);
  assert.deepEqual(migrated.filter(row => row.cancelledAt).map(row => row.id).sort(), ["expired", "old"]);
  assert.ok(migrated.find(row => row.id === "accepted")?.acceptedAt);
  assert.deepEqual((await active()).map(row => row.id).sort(), ["new", "other"]);

  const input = { name: "Test", email: "Me@test.com", roleId: "r", jobRoleId: "j" };
  let sends = 0;
  const send = async () => { sends++; return "sent" as const; };
  const results = await Promise.all([input, { ...input, email: "me@test.com" }]
    .map(values => issueInvitation(db, "a", values, send)));
  assert.equal(sends, 1);
  const replaceId = results.find(result => !result.success)?.replaceId;
  assert.ok(replaceId);
  const retry = { ...input, replaceId };
  await assert.rejects(issueInvitation(db, "a", retry, send), /minuto/);
  await assert.rejects(issueInvitation(db, "b", { ...retry, jobRoleId: "k" }, send), /mudou/);
  assert.ok((await active()).some(row => row.id === replaceId));

  await client.exec("UPDATE invite SET created_at = now() - interval '2 minutes'");
  const rejected = await issueInvitation(db, "a", retry, async () => "rejected");
  assert.ok(rejected.replaceId);
  assert.ok((await rows()).find(row => row.id === replaceId)?.cancelledAt);
  assert.equal((await active()).find(row => row.id === rejected.replaceId)?.deliveryStatus, "rejected");
  await assert.rejects(issueInvitation(db, "a", retry, send), /mudou/);

  const timeout = await issueInvitation(db, "b", { ...input, jobRoleId: "k" }, async () => {
    throw new Error("timeout");
  });
  assert.ok(timeout.replaceId);
  assert.equal((await active()).find(row => row.id === timeout.replaceId)?.deliveryStatus, "unknown");
  await client.exec("UPDATE invite SET expires_at = now() - interval '1 hour' WHERE company_id = 'a'");
  assert.ok((await issueInvitation(db, "a", input, send)).success);
  assert.equal(sends, 2);
  assert.equal((await active()).filter(row => row.email === "me@test.com").length, 2);

  const previous = (await rows()).find(row => row.id === replaceId)!;
  const current = (await active()).find(row =>
    row.companyId === "a" && row.email === "me@test.com"
  )!;
  const accept = (token: string) => redeemInvitation(db, {
    token, name: "Test", password: "test-password",
  });
  await assert.rejects(accept(previous.token), /inválido/);
  const attempts = await Promise.allSettled([accept(current.token), accept(current.token)]);
  if (attempts[0].status === "rejected" && attempts[1].status === "rejected") {
    throw attempts[0].reason;
  }
  assert.equal(attempts.filter(result => result.status === "fulfilled").length, 1);
  await assert.rejects(accept(current.token), /inválido/);
  assert.equal((await db.select().from(userTable)).length, 1);
  assert.equal((await db.select().from(accountTable)).length, 1);
  await assert.rejects(issueInvitation(db, "a", input, send), /cadastrado/);
});
