import type { InvoiceStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export interface InvoiceListFilters {
  search?: string;
  statut?: InvoiceStatus | "ALL";
  enseigne?: string;
  page: number;
  pageSize: number;
}

function buildWhere(
  filters: Pick<InvoiceListFilters, "search" | "statut" | "enseigne">,
): Prisma.InvoiceWhereInput {
  const where: Prisma.InvoiceWhereInput = { deletedAt: null };

  if (filters.statut && filters.statut !== "ALL") {
    where.statut = filters.statut;
  }

  if (filters.enseigne) {
    where.enseigne = { equals: filters.enseigne, mode: "insensitive" };
  }

  if (filters.search) {
    where.OR = [
      { codeFacture: { contains: filters.search, mode: "insensitive" } },
      { numeroFacture: { contains: filters.search, mode: "insensitive" } },
      { codeBon: { contains: filters.search, mode: "insensitive" } },
      { client: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return where;
}

export const invoiceRepository = {
  async findMany(filters: InvoiceListFilters) {
    const where = buildWhere(filters);

    const [items, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: filters.page * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.invoice.count({ where }),
    ]);

    return { items, total };
  },

  findByCode(codeFacture: string) {
    return prisma.invoice.findFirst({ where: { codeFacture, deletedAt: null } });
  },

  findById(id: string) {
    return prisma.invoice.findFirst({ where: { id, deletedAt: null } });
  },

  create(data: Prisma.InvoiceCreateInput) {
    return prisma.invoice.create({ data });
  },

  update(id: string, data: Prisma.InvoiceUpdateInput) {
    return prisma.invoice.update({ where: { id }, data });
  },

  markAsPaid(id: string) {
    return prisma.invoice.update({
      where: { id },
      data: { statut: "PAYE", paidAt: new Date() },
    });
  },

  softDelete(id: string) {
    return prisma.invoice.update({ where: { id }, data: { deletedAt: new Date() } });
  },

  async getStats() {
    const [impayees, payees, totalDu, totalEncaisse] = await Promise.all([
      prisma.invoice.count({ where: { deletedAt: null, statut: "IMPAYE" } }),
      prisma.invoice.count({ where: { deletedAt: null, statut: "PAYE" } }),
      prisma.invoice.aggregate({
        where: { deletedAt: null, statut: "IMPAYE" },
        _sum: { montantTTC: true },
      }),
      prisma.invoice.aggregate({
        where: { deletedAt: null, statut: "PAYE" },
        _sum: { montantTTC: true },
      }),
    ]);

    return {
      impayees,
      payees,
      totalDu: totalDu._sum.montantTTC?.toNumber() ?? 0,
      totalEncaisse: totalEncaisse._sum.montantTTC?.toNumber() ?? 0,
    };
  },

  async getRecent(limit = 5) {
    return prisma.invoice.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },

  async getEvolution(days = 14) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    return prisma.invoice.findMany({
      where: { deletedAt: null, createdAt: { gte: since } },
      select: { createdAt: true, montantTTC: true, statut: true },
      orderBy: { createdAt: "asc" },
    });
  },
};
