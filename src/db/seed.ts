import "dotenv/config";
import { createWorkspace } from "./create-workspace";

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Seed script cannot be executed in production");
  }

  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 8) {
    throw new Error(
      "SEED_ADMIN_PASSWORD env var must be set with at least 8 characters",
    );
  }

  console.log("🌱 Seeding database...");

  await createWorkspace({
    name: "Admin",
    email: "admin@acme.com",
    company: "Acme Inc",
    slug: "acme",
    password: adminPassword,
  }, "seed");

  console.log("✅ Seed finalizado com sucesso");

  process.exit(0);
}

seed().catch((err) => {
  console.error("Erro no seed", err instanceof Error ? err.name : "Erro inesperado");
  process.exit(1);
});
