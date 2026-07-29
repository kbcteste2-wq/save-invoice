import { prisma } from "@/lib/prisma";
import { APP_NAME, DEFAULT_TVA_RATE } from "@/lib/constants";
import type { Prisma } from "@prisma/client";

export const companySettingRepository = {
  async getOrCreate() {
    const existing = await prisma.companySetting.findFirst();
    if (existing) return existing;

    return prisma.companySetting.create({
      data: { nom: APP_NAME, tauxTva: DEFAULT_TVA_RATE },
    });
  },

  async update(id: string, data: Prisma.CompanySettingUpdateInput) {
    return prisma.companySetting.update({ where: { id }, data });
  },
};
