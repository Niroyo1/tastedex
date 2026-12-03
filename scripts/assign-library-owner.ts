import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = process.argv[2];

  if (!email) {
    throw new Error("Usage: tsx scripts/assign-library-owner.ts <email>");
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new Error(`No user found with email ${email}`);
  }

  const updated = await prisma.$executeRaw`
    UPDATE "Library" SET "userId" = ${user.id} WHERE "userId" IS NULL
  `;

  console.log(`Assigned ${updated} library rows to ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());