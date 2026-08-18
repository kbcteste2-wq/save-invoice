"use client";

import { useState } from "react";
import { CheckCircle2, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { InvoiceFormDialog } from "@/features/invoices/components/invoice-form-dialog";
import { useDeleteInvoice, usePayInvoice } from "@/features/invoices/hooks/use-invoices";
import type { InvoiceDTO } from "@/features/invoices/services/invoice.service";

export function InvoiceRowActions({
  invoice,
  defaultTauxTva,
  enseigne,
}: {
  invoice: InvoiceDTO;
  defaultTauxTva: number;
  enseigne: string;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const payInvoice = usePayInvoice();
  const deleteInvoice = useDeleteInvoice();

  async function handlePay() {
    const result = await payInvoice.mutateAsync(invoice.id);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success(`Facture ${invoice.codeFacture} marquee comme payee.`);
  }

  async function handleDelete() {
    const result = await deleteInvoice.mutateAsync(invoice.id);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Facture supprimee.");
  }

  return (
    <div className="flex items-center justify-end gap-1">
      {invoice.statut === "IMPAYE" && (
        <ConfirmDialog
          trigger={
            <Button variant="outline" size="sm" className="text-success border-success/40 hover:bg-success/10">
              <CheckCircle2 className="size-4" />
              Payer
            </Button>
          }
          title="Marquer cette facture comme payee ?"
          description={`La facture ${invoice.codeFacture ?? "sans code"} (${invoice.client ?? "client non renseigne"}) passera du statut Impayee a Payee.`}
          confirmLabel="Confirmer le paiement"
          onConfirm={handlePay}
        />
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setEditOpen(true)}>
            <Pencil className="size-4" />
            Modifier
          </DropdownMenuItem>
          <ConfirmDialog
            trigger={
              <DropdownMenuItem variant="destructive" onSelect={(e) => e.preventDefault()}>
                <Trash2 className="size-4" />
                Supprimer
              </DropdownMenuItem>
            }
            title="Supprimer cette facture ?"
            description={`La facture ${invoice.codeFacture ?? "sans code"} sera retiree de la liste.`}
            confirmLabel="Supprimer"
            destructive
            onConfirm={handleDelete}
          />
        </DropdownMenuContent>
      </DropdownMenu>

      <InvoiceFormDialog
        invoice={invoice}
        defaultTauxTva={defaultTauxTva}
        enseigne={enseigne}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </div>
  );
}
