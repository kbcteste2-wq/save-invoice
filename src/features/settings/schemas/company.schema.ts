import { z } from "zod";

export const companySettingSchema = z.object({
  nom: z.string().min(1, "Le nom de l'entreprise est requis").max(150),
  telephone: z.string().max(30).optional().or(z.literal("")),
  email: z.string().email("Email invalide").optional().or(z.literal("")),
  adresse: z.string().max(255).optional().or(z.literal("")),
  rccm: z.string().max(50).optional().or(z.literal("")),
  nif: z.string().max(50).optional().or(z.literal("")),
  tauxTva: z.number().min(0, "Le taux ne peut pas etre negatif").max(100, "100% maximum"),
});

export type CompanySettingInput = z.infer<typeof companySettingSchema>;
