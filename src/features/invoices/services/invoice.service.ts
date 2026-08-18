import type { Invoice } from "@prisma/client";

import { invoiceRepository, type InvoiceListFilters } from "@/repositories/invoice.repository";
import type { InvoiceFormInput } from "@/features/invoices/schemas/invoice.schema";

export class InvoiceServiceError extends Error {}

export interface InvoiceDTO {
  id: string;
  codeFacture: string | null;
  numeroFacture: string | null;
  codeBon: string | null;
  client: string | null;
  enseigne: string;
  telephone: string | null;
  description: string | null;
  montantHT: number;
  tva: number;
  montantTTC: number;
  dateFacture: string;
  statut: Invoice["statut"];
  paidAt: string | null;
  createdAt: string;
}

function toDTO(invoice: Invoice): InvoiceDTO {
  return {
    id: invoice.id,
    codeFacture: invoice.codeFacture,
    numeroFacture: invoice.numeroFacture,
    codeBon: invoice.codeBon,
    client: invoice.client,
    enseigne: invoice.enseigne,
    telephone: invoice.telephone,
    description: invoice.description,
    montantHT: invoice.montantHT.toNumber(),
    tva: invoice.tva.toNumber(),
    montantTTC: invoice.montantTTC.toNumber(),
    dateFacture: invoice.dateFacture.toISOString(),
    statut: invoice.statut,
    paidAt: invoice.paidAt ? invoice.paidAt.toISOString() : null,
    createdAt: invoice.createdAt.toISOString(),
  };
}

function computeAmounts(montantHT: number, tauxTva: number) {
  const tva = Math.round(montantHT * (tauxTva / 100) * 100) / 100;
  const montantTTC = Math.round((montantHT + tva) * 100) / 100;
  return { tva, montantTTC };
}

export const invoiceService = {
  async list(filters: InvoiceListFilters) {
    const { items, total } = await invoiceRepository.findMany(filters);
    return {
      items: items.map(toDTO),
      total,
      pageCount: Math.max(1, Math.ceil(total / filters.pageSize)),
    };
  },

  async create(input: InvoiceFormInput, createdById: string | null) {
    if (input.codeFacture) {
      const existing = await invoiceRepository.findByCode(input.codeFacture);
      if (existing) {
        throw new InvoiceServiceError(`Le code facture "${input.codeFacture}" existe deja.`);
      }
    }

    const montantHT = input.montantHT ?? 0;
    const { tva, montantTTC } = computeAmounts(montantHT, input.tauxTva ?? 0);

    const invoice = await invoiceRepository.create({
      codeFacture: input.codeFacture ?? null,
      numeroFacture: input.numeroFacture ?? null,
      codeBon: input.codeBon ?? null,
      client: input.client ?? null,
      enseigne: input.enseigne,
      telephone: input.telephone || null,
      description: input.description || null,
      ...(input.dateFacture ? { dateFacture: new Date(input.dateFacture) } : {}),
      montantHT,
      tva,
      montantTTC,
      ...(createdById ? { createdBy: { connect: { id: createdById } } } : {}),
    });

    return toDTO(invoice);
  },

  async update(id: string, input: InvoiceFormInput) {
    if (input.codeFacture) {
      const existing = await invoiceRepository.findByCode(input.codeFacture);
      if (existing && existing.id !== id) {
        throw new InvoiceServiceError(`Le code facture "${input.codeFacture}" existe deja.`);
      }
    }

    const montantHT = input.montantHT ?? 0;
    const { tva, montantTTC } = computeAmounts(montantHT, input.tauxTva ?? 0);

    const invoice = await invoiceRepository.update(id, {
      codeFacture: input.codeFacture ?? null,
      numeroFacture: input.numeroFacture ?? null,
      codeBon: input.codeBon ?? null,
      client: input.client ?? null,
      enseigne: input.enseigne,
      telephone: input.telephone || null,
      description: input.description || null,
      ...(input.dateFacture ? { dateFacture: new Date(input.dateFacture) } : {}),
      montantHT,
      tva,
      montantTTC,
    });

    return toDTO(invoice);
  },

  async pay(id: string) {
    const invoice = await invoiceRepository.findById(id);
    if (!invoice) {
      throw new InvoiceServiceError("Facture introuvable.");
    }
    if (invoice.statut === "PAYE") {
      throw new InvoiceServiceError("Cette facture est deja marquee comme payee.");
    }

    const updated = await invoiceRepository.markAsPaid(id);
    return toDTO(updated);
  },

  async remove(id: string) {
    const invoice = await invoiceRepository.findById(id);
    if (!invoice) {
      throw new InvoiceServiceError("Facture introuvable.");
    }
    await invoiceRepository.softDelete(id);
  },

  async stats() {
    return invoiceRepository.getStats();
  },

  async recent(limit?: number) {
    const items = await invoiceRepository.getRecent(limit);
    return items.map(toDTO);
  },

  async evolution(days?: number) {
    const items = await invoiceRepository.getEvolution(days);
    return items.map((item) => ({
      createdAt: item.createdAt.toISOString(),
      montantTTC: item.montantTTC.toNumber(),
      statut: item.statut,
    }));
  },
};
