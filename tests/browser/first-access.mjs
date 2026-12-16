import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

export async function checkFirstAccess(browser, admin, origin, slug) {
  const email = "first-access@example.com";
  const temporary = randomUUID();
  const password = randomUUID();
  const list = origin + "/" + slug + "/management/collaborators";
  await admin.goto(list + "/create", { waitUntil: "networkidle" });
  assert.equal(await admin.getByRole("checkbox", { name: /Enviar convite/ }).count(), 0);
  await admin.locator("input[name=name]").fill("Primeiro acesso");
  await admin.locator("input[name=email]").fill(email);
  await admin.getByRole("combobox", { name: "Função" }).click();
  await admin.getByRole("option", { name: "user", exact: true }).click();
  await admin.getByRole("combobox", { name: "Cargo" }).click();
  await admin.getByRole("option").first().click();
  await admin.locator("input[type=password]").fill(temporary);
  await admin.getByRole("button", { name: "Cadastrar colaborador" }).click();
  await admin.waitForURL(list);
  await admin.getByText(email, { exact: true }).first().waitFor();

  const login = async secret => {
    const page = await browser.newPage();
    await page.goto(origin + "/authentication", { waitUntil: "networkidle" });
    await page.locator("input[name=email]").fill(email);
    await page.locator("input[name=password]").fill(secret);
    await page.locator("button[type=submit]").click();
    return page;
  };
  const home = origin + "/" + slug + "/tickets/all-tickets";
  const first = await login(temporary);
  const replacement = first.locator("input[autocomplete=new-password]");
  await replacement.waitFor();
  assert.ok(!(await first.context().cookies()).some(c => c.name.includes("session_token")));
  await replacement.fill(temporary);
  await first.locator("button[type=submit]").click();
  await first.getByText(/Escolha uma senha diferente/).first().waitFor();
  await replacement.fill(password);
  await first.locator("button[type=submit]").click();
  await first.waitForURL(home);
  await first.close();
  const expired = await login(temporary);
  await expired.getByText(/senha inválidos/i).first().waitFor();
  await expired.close();
  const returning = await login(password);
  await returning.waitForURL(home);
  await returning.close();
  console.log("PASS direct registration, mandatory password change and subsequent login");
}
