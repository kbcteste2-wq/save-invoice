import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

import { APP_NAME } from "../src/lib/constants";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@ouattarabarakissa.com").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMoi123!";
  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "Barakissa Ouattara",
      email,
      password: hashedPassword,
    },
  });

  const companySettingCount = await prisma.companySetting.count();
  if (companySettingCount === 0) {
    await prisma.companySetting.create({
      data: {
        nom: APP_NAME,
        logo: "/logo/logo.png",
        telephone: "",
        email: "",
        adresse: "",
        rccm: "",
        nif: "",
      },
    });
  }

  console.log(`Seed termine. Compte de connexion: ${email} / ${password}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
