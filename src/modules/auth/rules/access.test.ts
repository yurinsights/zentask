import { strict as assert } from "node:assert";
import { test } from "node:test";
import { ROLES } from "../../../types/roles";
import { homePath, ticketOwnerFilter } from "./access";

for (const role of ["ADMIN", "TECHNICIAN", "USER"]) {
  test(`${role} recebe o destino e o escopo de chamados do perfil`, () => {
    const permissions = ROLES[role];
    const actor = { id: "self", permissions };
    const team = role !== "USER";
    assert.equal(homePath("acme", permissions), team ? "/acme/dashboard" : "/acme/tickets/all-tickets");
    assert.equal(ticketOwnerFilter(actor), team ? undefined : "self");
    assert.equal(ticketOwnerFilter(actor, "other"), team ? "other" : "self");
    assert.equal(ticketOwnerFilter(actor, "self"), "self");
    assert.equal(permissions.includes("user:manage"), role === "ADMIN");
    assert.equal(permissions.includes("ticket:kanban:view"), team);
  });
}

test("perfil sem permissões não recebe um destino circular", () => {
  assert.equal(homePath("acme", []), null);
});
