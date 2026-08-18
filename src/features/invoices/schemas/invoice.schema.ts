import { z } from "zod";

function optionalText(max: number, uppercase = false) {
  return z
    .string()
    .max(max, `${max} caracteres maximum`)
    .optional()
    .or(z.literal(""))
    .transform((value) => {
      const trimmed = value?.trim();
      if (!trimmed) return undefined;
      return uppercase ? trimmed.toUpperCase() : trimmed;
    });
}

export const invoiceFormSchema = z.object({
  codeFacture: optionalText(50, true),
  numeroFacture: optionalText(50, true),
  codeBon: optionalText(50, true),
  client: optionalText(150),
  enseigne: z.enum(["Carrefour", "Auchan"]),
  telephone: z.string().max(30).optional().or(z.literal("")),
  description: z.string().max(500).optional().or(z.literal("")),
  dateFacture: z.string().optional().or(z.literal("")),
  montantHT: z.number().min(0, "Le montant HT ne peut pas etre negatif").optional(),
  tauxTva: z.number().min(0, "Le taux ne peut pas etre negatif").max(100, "100% maximum").optional(),
});

export type InvoiceFormInput = z.infer<typeof invoiceFormSchema>;
export type InvoiceFormValues = z.input<typeof invoiceFormSchema>;

export const invoiceListQuerySchema = z.object({
  search: z.string().trim().optional().default(""),
  statut: z.enum(["ALL", "IMPAYE", "PAYE"]).optional().default("ALL"),
  enseigne: z.string().trim().optional(),
  page: z.coerce.number().int().min(0).optional().default(0),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export type InvoiceListQuery = z.infer<typeof invoiceListQuerySchema>;
