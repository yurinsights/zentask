import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
async function seedDatabase() {
  try {
    console.log("🌱 Seeding database...");

    // ===== COMPANY =====
    const company = await prisma.company.create({
      data: {
        name: "Empresa Interna LTDA",
      },
    });

    // ===== SECTORS =====
    const sectorsData = ["TI", "Suporte", "Financeiro", "RH"];

    const sectors = [];
    for (const name of sectorsData) {
      const sector = await prisma.sector.create({
        data: {
          name,
          companyId: company.id,
        },
      });
      sectors.push(sector);
    }

    // ===== ROLES =====
    const rolesData = [
      { name: "GESTOR", description: "Visualiza todos os chamados" },
      { name: "AGENT", description: "Técnico responsável pelo atendimento" },
      { name: "USER", description: "Colaborador que abre chamados" },
    ];

    const roles = [];
    for (const role of rolesData) {
      const createdRole = await prisma.role.create({
        data: role,
      });
      roles.push(createdRole);
    }

    const gestorRole = roles.find(r => r.name === "GESTOR")!;
    const agentRole = roles.find(r => r.name === "AGENT")!;
    const userRole = roles.find(r => r.name === "USER")!;

    // ===== USERS =====
    const usersData = [
      {
        name: "Gestor Geral",
        email: "gestor@empresa.com",
        roleId: gestorRole.id,
        sectorIndex: 0,
      },
      {
        name: "Técnico TI",
        email: "ti@empresa.com",
        roleId: agentRole.id,
        sectorIndex: 0,
      },
      {
        name: "Técnico Suporte",
        email: "suporte@empresa.com",
        roleId: agentRole.id,
        sectorIndex: 1,
      },
      {
        name: "Colaborador Financeiro",
        email: "financeiro@empresa.com",
        roleId: userRole.id,
        sectorIndex: 2,
      },
      {
        name: "Colaborador RH",
        email: "rh@empresa.com",
        roleId: userRole.id,
        sectorIndex: 3,
      },
    ];

    const users = [];
    for (const user of usersData) {
      const createdUser = await prisma.user.create({
        data: {
          name: user.name,
          email: user.email,
          companyId: company.id,
          sectorId: sectors[user.sectorIndex].id,
          roleId: user.roleId,
        },
      });
      users.push(createdUser);
    }

    const technicians = users.filter(u => u.roleId === agentRole.id);
    const collaborators = users.filter(u => u.roleId === userRole.id);

    // ===== TICKETS =====
    const ticketsData = [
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
    ];

    const tickets = [];
    for (const ticket of ticketsData) {
      const createdTicket = await prisma.ticket.create({
        data: {
          title: ticket.title,
          description: ticket.description,
          priority: ticket.priority,
          status: ticket.status,
          companyId: company.id,
          sectorId: sectors[ticket.sectorIndex].id,
          createdById:
            collaborators[Math.floor(Math.random() * collaborators.length)].id,
        },
      });

      tickets.push(createdTicket);
    }

    // ===== ASSIGNMENTS =====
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
    await prisma.$disconnect();
  } catch (error) {
    console.error("❌ Erro ao executar seed:", error);
    await prisma.$disconnect();
  }
}

seedDatabase();
