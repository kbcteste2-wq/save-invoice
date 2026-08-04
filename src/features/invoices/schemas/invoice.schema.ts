import { z } from "zod";

export const invoiceFormSchema = z.object({
  codeFacture: z
    .string()
    .min(1, "Le code facture est requis")
    .max(50, "50 caracteres maximum")
    .transform((value) => value.trim().toUpperCase()),
  numeroFacture: z
    .string()
    .min(1, "Le numero facture est requis")
    .max(50, "50 caracteres maximum")
    .transform((value) => value.trim().toUpperCase()),
  codeBon: z
    .string()
    .min(1, "Le code du bon est requis")
    .max(50, "50 caracteres maximum")
    .transform((value) => value.trim().toUpperCase()),
  client: z.string().min(1, "Le client est requis").max(150),
  telephone: z.string().max(30).optional().or(z.literal("")),
  description: z.string().max(500).optional().or(z.literal("")),
  dateFacture: z.string().min(1, "La date est requise"),
  montantHT: z.number().positive("Le montant HT doit etre positif"),
  tauxTva: z.number().min(0, "Le taux ne peut pas etre negatif").max(100, "100% maximum"),
});

export type InvoiceFormInput = z.infer<typeof invoiceFormSchema>;

export const invoiceListQuerySchema = z.object({
  search: z.string().trim().optional().default(""),
  statut: z.enum(["ALL", "IMPAYE", "PAYE"]).optional().default("ALL"),
  client: z.string().trim().optional(),
  page: z.coerce.number().int().min(0).optional().default(0),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export type InvoiceListQuery = z.infer<typeof invoiceListQuerySchema>;
