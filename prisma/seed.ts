import { PrismaClient } from "@prisma/client";
import { upsertCatalog } from "../src/data/seed-catalog";

const prisma = new PrismaClient();

upsertCatalog(prisma)
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
