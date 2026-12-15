import assert from "node:assert/strict";
import test from "node:test";
import { mutationError, runMutation } from "./mutation";

test("somente uma confirmação explícita sem erros permite avançar", () => {
  for (const result of [undefined, {}, { data: {} }, { data: { success: false } }]) {
    assert.ok(mutationError(result));
  }
  assert.equal(mutationError({ data: { success: true }, serverError: "Conflito" }), "Conflito");
  assert.equal(mutationError({ validationErrors: { _errors: ["Conta inválida"] } }), "Conta inválida");
  assert.equal(mutationError({
    validationErrors: { _errors: [], contact: { email: { _errors: ["E-mail inválido"] } } },
  }), "E-mail inválido");
  assert.equal(mutationError({ data: { success: true } }), undefined);
});

test("falha de rede preserva a mensagem segura e permite nova tentativa", async () => {
  const error = await runMutation(async () => { throw new Error("detalhe interno"); });
  assert.match(error ?? "", /conexão/);
  assert.doesNotMatch(error ?? "", /detalhe interno/);
  assert.equal(await runMutation(async () => ({ data: { success: true } })), undefined);
});
