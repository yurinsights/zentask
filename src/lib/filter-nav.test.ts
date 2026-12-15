import assert from "node:assert/strict";
import test from "node:test";
import { navMain } from "@/constants/sidebar-links";
import { ROLES } from "@/types/roles";
import { filterNavByPermissions } from "./filter-nav";

test("o menu respeita o perfil sem modificar a configuração compartilhada", () => {
  const personal = filterNavByPermissions(navMain, ROLES.USER);
  assert.deepEqual(personal.map(item => item.title), ["Chamados"]);
  assert.deepEqual(personal[0].items?.map(item => item.title), ["Meus chamados"]);
  for (const role of ["TECHNICIAN", "ADMIN"]) {
    const menu = filterNavByPermissions(navMain, ROLES[role]);
    assert.equal(menu.some(item => item.title === "Gestão"), role === "ADMIN");
    assert.deepEqual(menu.find(item => item.title === "Chamados")?.items?.map(item => item.title),
      ["Lista de chamados", "Painel de chamados"]);
  }
  assert.deepEqual(filterNavByPermissions(navMain, []), []);
});
