"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createInvoiceAction,
  deleteInvoiceAction,
  listInvoicesAction,
  payInvoiceAction,
  updateInvoiceAction,
} from "@/features/invoices/actions/invoice.actions";
import type { InvoiceFormInput, InvoiceListQuery } from "@/features/invoices/schemas/invoice.schema";

const INVOICES_KEY = "invoices";

export function useInvoicesQuery(query: Partial<InvoiceListQuery>) {
  return useQuery({
    queryKey: [INVOICES_KEY, query],
    queryFn: () => listInvoicesAction(query),
    placeholderData: keepPreviousData,
  });
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: InvoiceFormInput) => createInvoiceAction(input),
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: [INVOICES_KEY] });
      }
    },
  });
}

export function useUpdateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: InvoiceFormInput }) =>
      updateInvoiceAction(id, input),
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: [INVOICES_KEY] });
      }
    },
  });
}

export function usePayInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => payInvoiceAction(id),
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: [INVOICES_KEY] });
      }
    },
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteInvoiceAction(id),
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: [INVOICES_KEY] });
      }
    },
  });
}
