import { db } from "./index";
import { companyTable } from "./schema";
import { createWorkspace as provision, type Owner } from "./provision";

export async function needsSetup() {
  if (process.env.ZENTASK_LOCAL_SETUP !== "1") return false;
  const [company] = await db.select({ id: companyTable.id }).from(companyTable).limit(1);
  return !company;
}

export async function createWorkspace(owner: Owner) {
  if (process.env.ZENTASK_LOCAL_SETUP !== "1") return false;
  return provision(db, owner);
}
