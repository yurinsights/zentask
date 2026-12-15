import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { inputSchema } from "@/modules/tickets/schemas/create-ticket";
import { inviteCollaboratorSchema } from "./invite-collaborator";
import { acceptInviteSchema } from "./accept-invite";
import { updateCollaboratorSchema } from "./update-collaborator";

test("convite e edição exigem cargo e permitem ausência de setor", () => {
  const user = { id: randomUUID(), name: "Ana", email: "ana@example.com", jobRoleId: "j", roleId: "r" };
  for (const schema of [inviteCollaboratorSchema, updateCollaboratorSchema]) {
    assert.ok(schema.safeParse(user).success);
    assert.ok(!schema.safeParse({ ...user, jobRoleId: "" }).success);
  }
  assert.ok(!inviteCollaboratorSchema.safeParse({ ...user, email: "inválido" }).success);
  const acceptance = { token: randomUUID(), name: user.name, password: "12345678" };
  assert.ok(acceptInviteSchema.safeParse(acceptance).success);
  assert.ok(!acceptInviteSchema.safeParse({ ...acceptance, password: "123" }).success);
  assert.ok(!acceptInviteSchema.safeParse({ ...acceptance, token: "invalid" }).success);
});

test("o chamado exige setor, prioridade válida e descrição preenchida", () => {
  const ticket = { title: "Teste", description: "Teste de chamado", priority: "low", sectorId: randomUUID() };
  assert.ok(inputSchema.safeParse(ticket).success);
  for (const change of [{ sectorId: "" }, { priority: "other" }, { description: " ".repeat(12) }]) {
    assert.ok(!inputSchema.safeParse({ ...ticket, ...change }).success);
  }
});
