"use server";

import { invoiceService } from "@/features/invoices/services/invoice.service";

export async function getDashboardDataAction() {
  const [stats, recent, evolution] = await Promise.all([
    invoiceService.stats(),
    invoiceService.recent(5),
    invoiceService.evolution(14),
  ]);

  return { stats, recent, evolution };
}
