import { strict as assert } from "node:assert";
import { test } from "node:test";
import { isTicketParticipant } from "./participation";
import { statusUpdate, transitionError } from "./status";

const ticket = { companyId: "a", createdById: "owner", assignments: [{ userId: "tech" }] };

test("só o criador e os responsáveis da mesma empresa participam", () => {
  for (const id of ["owner", "tech"]) {
    assert.ok(isTicketParticipant({ id, companyId: "a" }, ticket));
    assert.ok(!isTicketParticipant({ id, companyId: "b" }, ticket));
  }
  assert.ok(!isTicketParticipant({ id: "other", companyId: "a" }, ticket));
});

test("sair de aberto exige responsável e repetir o status é inválido", () => {
  for (const next of ["DONE", "IN_PROGRESS"] as const) {
    assert.ok(transitionError("OPEN", next, false));
    assert.equal(transitionError("OPEN", next, true), null);
    assert.ok(transitionError(next, next, true));
  }
});

test("concluir registra a data e reabrir limpa a conclusão", () => {
  const now = new Date("2026-12-01T12:00:00Z");
  assert.equal(statusUpdate("DONE", now).finishedAt, now);
  assert.equal(statusUpdate("OPEN", now).finishedAt, null);
  assert.equal(statusUpdate("IN_PROGRESS", now).finishedAt, null);
});

test("voltar à fila dispensa responsável e iniciar ou concluir exige um elegível", () => {
  assert.equal(transitionError("DONE", "OPEN", false), null);
  assert.ok(transitionError("DONE", "IN_PROGRESS", false));
  assert.ok(transitionError("IN_PROGRESS", "DONE", false));
});
