import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin123!", 10);

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@example.com",
      passwordHash,
      role: "ADMIN"
    }
  });

  const agent = await prisma.agent.upsert({
    where: { email: "agent@example.com" },
    update: {},
    create: {
      name: "Sales Agent",
      email: "agent@example.com",
      phone: "+919876543210",
      telegramChatId: null
    }
  });

  await prisma.lead.upsert({
    where: { id: "demo-lead-rahul" },
    update: {},
    create: {
      id: "demo-lead-rahul",
      name: "Rahul Patil",
      phone: "+919876543210",
      projectInterest: "2 BHK Premium",
      budget: "8000000",
      source: "SEED",
      status: "NEW",
      assignedAgentId: agent.id,
      conversations: {
        create: [
          {
            sender: "CUSTOMER",
            message: "I am interested in 2 BHK Premium."
          }
        ]
      }
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

