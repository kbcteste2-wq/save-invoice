import type { InvoiceStatus } from "@prisma/client";

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  IMPAYE: "Impayee",
  PAYE: "Payee",
};

export const INVOICE_STATUS_BADGE_VARIANT: Record<InvoiceStatus, "warning" | "success"> = {
  IMPAYE: "warning",
  PAYE: "success",
};

export const DEFAULT_TVA_RATE = 18;

export const APP_NAME = "Ouattara Barakissa Fruits & Legumes";
