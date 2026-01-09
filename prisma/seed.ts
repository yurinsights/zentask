import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "crypto";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  }),
});

async function seedDatabase() {
  await prisma.$transaction(async (tx) => {
    await tx.session.deleteMany();
    await tx.account.deleteMany();
    await tx.ticketAssignment.deleteMany();
    await tx.ticket.deleteMany();
    await tx.rolePermission.deleteMany();
    await tx.permission.deleteMany();
    await tx.user.deleteMany();
    await tx.jobRole.deleteMany();
    await tx.role.deleteMany();
    await tx.sector.deleteMany();
    await tx.company.deleteMany();

    const company = await tx.company.create({
      data: { id: randomUUID(), name: "Empresa Interna LTDA", slug: "empresa-interna" },
    });

    const sectors = await Promise.all(
      ["TI", "Suporte", "Financeiro", "RH"].map((name) =>
        tx.sector.create({
          data: { id: randomUUID(), name, companyId: company.id },
        })
      )
    );

    const [managerRole, agentRole, userRole] = await Promise.all([
      tx.role.create({
        data: { id: randomUUID(), name: "GESTOR", description: "Administrador" },
      }),
      tx.role.create({
        data: { id: randomUUID(), name: "AGENT", description: "Técnico" },
      }),
      tx.role.create({
        data: { id: randomUUID(), name: "USER", description: "Usuário" },
      }),
    ]);

    const permissionKeys = [
      "ticket:create",
      "ticket:view",
      "ticket:edit",
      "ticket:assign",
      "ticket:close",
      "ticket:reopen",
      "user:manage",
    ];

    const permissions = await Promise.all(
      permissionKeys.map((key) =>
        tx.permission.create({
          data: { id: randomUUID(), key },
        })
      )
    );

    const permissionByKey: Record<string, { id: string }> =
      Object.fromEntries(permissions.map((p) => [p.key, p]));

    await tx.rolePermission.createMany({
      data: [
        ...permissions.map((p) => ({
          roleId: managerRole.id,
          permissionId: p.id,
        })),
        ...[
          "ticket:create",
          "ticket:view",
          "ticket:assign",
          "ticket:close",
          "ticket:edit",
        ].map((key) => ({
          roleId: agentRole.id,
          permissionId: permissionByKey[key].id,
        })),
        ...[
          "ticket:create",
          "ticket:view",
          "ticket:edit",
        ].map((key) => ({
          roleId: userRole.id,
          permissionId: permissionByKey[key].id,
        })),
      ],
    });

    const [managerJob, tecnicoJob, colaboradorJob] = await Promise.all([
      tx.jobRole.create({ data: { id: randomUUID(), name: "Gestor" } }),
      tx.jobRole.create({ data: { id: randomUUID(), name: "Técnico" } }),
      tx.jobRole.create({ data: { id: randomUUID(), name: "Colaborador" } }),
    ]);

    const users = await Promise.all([
      tx.user.create({
        data: {
          id: randomUUID(),
          name: "Gestor Geral",
          email: "gestor@empresa.com",
          companyId: company.id,
          sectorId: sectors[0].id,
          roleId: managerRole.id,
          jobRoleId: managerJob.id,
        },
      }),
      tx.user.create({
        data: {
          id: randomUUID(),
          name: "Técnico TI",
          email: "ti@empresa.com",
          companyId: company.id,
          sectorId: sectors[0].id,
          roleId: agentRole.id,
          jobRoleId: tecnicoJob.id,
        },
      }),
      tx.user.create({
        data: {
          id: randomUUID(),
          name: "Colaborador Financeiro",
          email: "financeiro@empresa.com",
          companyId: company.id,
          sectorId: sectors[2].id,
          roleId: userRole.id,
          jobRoleId: colaboradorJob.id,
        },
      }),
    ]);

    const technicians = users.filter((u) => u.roleId === agentRole.id);
    const collaborators = users.filter((u) => u.roleId === userRole.id);

    const tickets = await Promise.all(
      [
        {
          title: "Computador não liga",
          description: "Nada acontece",
          priority: "HIGH",
          status: "OPEN",
          sectorIndex: 0,
        },
        {
          title: "Sistema fora",
          description: "Sistema caiu",
          priority: "CRITICAL",
          status: "OPEN",
          sectorIndex: 1,
        },
      ].map((t) =>
        tx.ticket.create({
          data: {
            id: randomUUID(),
            title: t.title,
            description: t.description,
            priority: t.priority,
            status: t.status,
            companyId: company.id,
            sectorId: sectors[t.sectorIndex].id,
            createdById:
              collaborators[Math.floor(Math.random() * collaborators.length)].id,
          },
        })
      )
    );

    for (const ticket of tickets) {
      await tx.ticketAssignment.create({
        data: {
          id: randomUUID(),
          ticketId: ticket.id,
          userId:
            technicians[Math.floor(Math.random() * technicians.length)].id,
        },
      });
    }
  });

  await prisma.$disconnect();
}

seedDatabase();
  console.log("Database seeded successfully");
