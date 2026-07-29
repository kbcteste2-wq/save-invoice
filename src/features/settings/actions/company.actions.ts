"use server";

import { revalidatePath } from "next/cache";

import { companySettingRepository } from "@/repositories/company-setting.repository";
import { companySettingSchema, type CompanySettingInput } from "@/features/settings/schemas/company.schema";

export type ActionResult<T> = { success: true; data: T } | { success: false; error: string };

export async function getCompanySettingAction() {
  const company = await companySettingRepository.getOrCreate();
  return {
    id: company.id,
    nom: company.nom,
    telephone: company.telephone ?? "",
    email: company.email ?? "",
    adresse: company.adresse ?? "",
    rccm: company.rccm ?? "",
    nif: company.nif ?? "",
    tauxTva: company.tauxTva.toNumber(),
  };
}

export async function updateCompanySettingAction(
  id: string,
  input: CompanySettingInput,
): Promise<ActionResult<null>> {
  try {
    const parsed = companySettingSchema.parse(input);
    await companySettingRepository.update(id, {
      nom: parsed.nom,
      telephone: parsed.telephone || null,
      email: parsed.email || null,
      adresse: parsed.adresse || null,
      rccm: parsed.rccm || null,
      nif: parsed.nif || null,
      tauxTva: parsed.tauxTva,
    });
    revalidatePath("/settings");
    return { success: true, data: null };
  } catch {
    return { success: false, error: "Une erreur est survenue lors de l'enregistrement." };
  }
}
