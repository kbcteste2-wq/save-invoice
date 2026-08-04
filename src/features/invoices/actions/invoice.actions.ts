"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import {
  invoiceFormSchema,
  invoiceListQuerySchema,
  type InvoiceFormInput,
  type InvoiceListQuery,
} from "@/features/invoices/schemas/invoice.schema";
import { invoiceService, InvoiceServiceError } from "@/features/invoices/services/invoice.service";

export type ActionResult<T> = { success: true; data: T } | { success: false; error: string };

export async function listInvoicesAction(query: Partial<InvoiceListQuery>) {
  const parsed = invoiceListQuerySchema.parse(query);
  return invoiceService.list(parsed);
}

export async function createInvoiceAction(input: InvoiceFormInput): Promise<ActionResult<null>> {
  try {
    const parsed = invoiceFormSchema.parse(input);
    const session = await auth();
    await invoiceService.create(parsed, session?.user?.id ?? null);
    revalidatePath("/invoices/carrefour");
    revalidatePath("/invoices/auchan");
    revalidatePath("/dashboard");
    return { success: true, data: null };
  } catch (error) {
    if (error instanceof InvoiceServiceError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Une erreur est survenue lors de l'enregistrement." };
  }
}

export async function updateInvoiceAction(
  id: string,
  input: InvoiceFormInput,
): Promise<ActionResult<null>> {
  try {
    const parsed = invoiceFormSchema.parse(input);
    await invoiceService.update(id, parsed);
    revalidatePath("/invoices/carrefour");
    revalidatePath("/invoices/auchan");
    revalidatePath("/dashboard");
    return { success: true, data: null };
  } catch (error) {
    if (error instanceof InvoiceServiceError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Une erreur est survenue lors de la mise a jour." };
  }
}

export async function payInvoiceAction(id: string): Promise<ActionResult<null>> {
  try {
    await invoiceService.pay(id);
    revalidatePath("/invoices/carrefour");
    revalidatePath("/invoices/auchan");
    revalidatePath("/dashboard");
    return { success: true, data: null };
  } catch (error) {
    if (error instanceof InvoiceServiceError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Une erreur est survenue lors du paiement." };
  }
}

export async function deleteInvoiceAction(id: string): Promise<ActionResult<null>> {
  try {
    await invoiceService.remove(id);
    revalidatePath("/invoices/carrefour");
    revalidatePath("/invoices/auchan");
    revalidatePath("/dashboard");
    return { success: true, data: null };
  } catch (error) {
    if (error instanceof InvoiceServiceError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Une erreur est survenue lors de la suppression." };
  }
}
