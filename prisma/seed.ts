import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  }),
});

async function seedDatabase() {
  console.log("🌱 Seeding database (RESET MODE)...");

  try {
    /* ================= RESET ================= */
    await prisma.ticketAssignment.deleteMany();
    await prisma.ticket.deleteMany();
    await prisma.rolePermission.deleteMany();
    await prisma.permission.deleteMany();
    await prisma.user.deleteMany();
    await prisma.jobRole.deleteMany();
    await prisma.role.deleteMany();
    await prisma.sector.deleteMany();
    await prisma.company.deleteMany();

    /* ================= COMPANY ================= */
    const company = await prisma.company.create({
      data: { name: "Empresa Interna LTDA" },
    });

    /* ================= SECTORS ================= */
    const sectors = await Promise.all(
      ["TI", "Suporte", "Financeiro", "RH"].map((name) =>
        prisma.sector.create({
          data: {
            name,
            companyId: company.id,
          },
        })
      )
    );

    /* ================= ROLES ================= */
    const [managerRole, agentRole, userRole] = await Promise.all([
      prisma.role.create({
        data: { name: "GESTOR", description: "Administrador do sistema" },
      }),
      prisma.role.create({
        data: { name: "AGENT", description: "Técnico responsável por tickets" },
      }),
      prisma.role.create({
        data: { name: "USER", description: "Usuário comum" },
      }),
    ]);

    /* ================= PERMISSIONS ================= */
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
        prisma.permission.upsert({
          where: { key },
          update: {},
          create: { key },
        })
      )
    );

    const permissionByKey = Object.fromEntries(
      permissions.map((p) => [p.key, p])
    );

    /* ================= ROLE PERMISSIONS ================= */
    await prisma.rolePermission.createMany({
      data: [
        // GESTOR 
        ...permissions.map((p) => ({
          roleId: managerRole.id,
          permissionId: p.id,
        })),

        // AGENT
        {
          roleId: agentRole.id,
          permissionId: permissionByKey["ticket:create"].id,
        },
        {
          roleId: agentRole.id,
          permissionId: permissionByKey["ticket:view"].id,
        },
        {
          roleId: agentRole.id,
          permissionId: permissionByKey["ticket:assign"].id,
        },
        {
          roleId: agentRole.id,
          permissionId: permissionByKey["ticket:close"].id,
        },
        {
          roleId: agentRole.id,
          permissionId: permissionByKey["ticket:edit"].id,
        },

        // USER
        {
          roleId: userRole.id,
          permissionId: permissionByKey["ticket:create"].id,
        },
        {
          roleId: userRole.id,
          permissionId: permissionByKey["ticket:view"].id,
        },
        {
          roleId: userRole.id,
          permissionId: permissionByKey["ticket:edit"].id,
        },
      ],
      skipDuplicates: true,
    });

    /* ================= JOB ROLES ================= */
    const [managerJob, tecnicoJob, colaboradorJob] = await Promise.all([
      prisma.jobRole.create({ data: { name: "Gestor" } }),
      prisma.jobRole.create({ data: { name: "Técnico" } }),
      prisma.jobRole.create({ data: { name: "Colaborador" } }),
    ]);

    /* ================= USERS ================= */
    const users = await Promise.all([
      prisma.user.create({
        data: {
          name: "Gestor Geral",
          email: "gestor@empresa.com",
          companyId: company.id,
          sectorId: sectors[0].id,
          roleId: managerRole.id,
          jobRoleId: managerJob.id,
        },
      }),
      prisma.user.create({
        data: {
          name: "Técnico TI",
          email: "ti@empresa.com",
          companyId: company.id,
          sectorId: sectors[0].id,
          roleId: agentRole.id,
          jobRoleId: tecnicoJob.id,
        },
      }),
      prisma.user.create({
        data: {
          name: "Técnico Suporte",
          email: "suporte@empresa.com",
          companyId: company.id,
          sectorId: sectors[1].id,
          roleId: agentRole.id,
          jobRoleId: tecnicoJob.id,
        },
      }),
      prisma.user.create({
        data: {
          name: "Colaborador Financeiro",
          email: "financeiro@empresa.com",
          companyId: company.id,
          sectorId: sectors[2].id,
          roleId: userRole.id,
          jobRoleId: colaboradorJob.id,
        },
      }),
      prisma.user.create({
        data: {
          name: "Colaborador RH",
          email: "rh@empresa.com",
          companyId: company.id,
          sectorId: sectors[3].id,
          roleId: userRole.id,
          jobRoleId: colaboradorJob.id,
        },
      }),
    ]);

    const technicians = users.filter((u) => u.roleId === agentRole.id);
    const collaborators = users.filter((u) => u.roleId === userRole.id);

    /* ================= TICKETS ================= */
    const tickets = await Promise.all(
      [
        {
          title: "Computador não liga",
          description: "Ao apertar o botão, nada acontece.",
          priority: "HIGH",
          status: "OPEN",
          sectorIndex: 0,
        },
        {
          title: "Sistema fora do ar",
          description: "Não consigo acessar o sistema interno.",
          priority: "CRITICAL",
          status: "OPEN",
          sectorIndex: 1,
        },
        {
          title: "Erro na folha de pagamento",
          description: "Valores incorretos no salário.",
          priority: "MEDIUM",
          status: "OPEN",
          sectorIndex: 2,
        },
      ].map((ticket) =>
        prisma.ticket.create({
          data: {
            title: ticket.title,
            description: ticket.description,
            priority: ticket.priority,
            status: ticket.status,
            companyId: company.id,
            sectorId: sectors[ticket.sectorIndex].id,
            createdById:
              collaborators[Math.floor(Math.random() * collaborators.length)]
                .id,
          },
        })
      )
    );

    /* ================= ASSIGNMENTS ================= */
    for (const ticket of tickets) {
      const technician =
        technicians[Math.floor(Math.random() * technicians.length)];

      await prisma.ticketAssignment.create({
        data: {
          ticketId: ticket.id,
          userId: technician.id,
        },
      });
    }

    console.log("✅ Seed finalizado com sucesso!");
  } catch (error) {
    console.error("❌ Erro ao executar seed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seedDatabase();
