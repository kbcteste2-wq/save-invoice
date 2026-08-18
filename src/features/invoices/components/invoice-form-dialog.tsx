"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  invoiceFormSchema,
  type InvoiceFormInput,
  type InvoiceFormValues,
} from "@/features/invoices/schemas/invoice.schema";
import type { InvoiceDTO } from "@/features/invoices/services/invoice.service";
import { useCreateInvoice, useUpdateInvoice } from "@/features/invoices/hooks/use-invoices";
import { formatCurrency } from "@/utils/formatters";

interface InvoiceFormDialogProps {
  invoice?: InvoiceDTO;
  defaultTauxTva: number;
  enseigne: string;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const dateFactureRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;

function isValidFrenchDate(value: string): boolean {
  const match = value.match(dateFactureRegex);
  if (!match) return false;
  const [, day, month, year] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return (
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day)
  );
}

function formatDateForDisplay(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

function formatDateForStorage(displayDate: string | undefined): string | undefined {
  if (!displayDate) return undefined;
  const [day, month, year] = displayDate.split("/");
  return `${year}-${month}-${day}`;
}

function formatDateInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  const day = digits.slice(0, 2);
  const month = digits.slice(2, 4);
  const year = digits.slice(4, 8);
  return [day, month, year].filter(Boolean).join("/");
}

function toDefaultValues(
  invoice: InvoiceDTO | undefined,
  defaultTauxTva: number,
  enseigne: string,
): InvoiceFormValues {
  if (!invoice) {
    return {
      codeFacture: "",
      numeroFacture: "",
      codeBon: "",
      client: "",
      enseigne: enseigne as InvoiceFormValues["enseigne"],
      telephone: "",
      description: "",
      dateFacture: formatDateForDisplay(new Date().toISOString()),
      montantHT: 0,
      tauxTva: defaultTauxTva,
    };
  }

  const tauxTva = invoice.montantHT > 0 ? Math.round((invoice.tva / invoice.montantHT) * 100) : defaultTauxTva;

  return {
    codeFacture: invoice.codeFacture ?? "",
    numeroFacture: invoice.numeroFacture ?? "",
    codeBon: invoice.codeBon ?? "",
    client: invoice.client ?? "",
    enseigne: invoice.enseigne as InvoiceFormValues["enseigne"],
    telephone: invoice.telephone ?? "",
    description: invoice.description ?? "",
    dateFacture: formatDateForDisplay(invoice.dateFacture),
    montantHT: invoice.montantHT,
    tauxTva,
  };
}

export function InvoiceFormDialog({
  invoice,
  defaultTauxTva,
  enseigne,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
}: InvoiceFormDialogProps) {
  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? setControlledOpen! : setInternalOpen;
  const isEditMode = !!invoice;
  const createInvoice = useCreateInvoice();
  const updateInvoice = useUpdateInvoice();
  const isSubmitting = createInvoice.isPending || updateInvoice.isPending;

  const form = useForm<InvoiceFormValues, unknown, InvoiceFormInput>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: toDefaultValues(invoice, defaultTauxTva, enseigne),
  });

  useEffect(() => {
    if (open) {
      form.reset(toDefaultValues(invoice, defaultTauxTva, enseigne));
    }
  }, [open, invoice, defaultTauxTva, enseigne, form]);

  const montantHT = form.watch("montantHT") || 0;
  const tauxTva = form.watch("tauxTva") || 0;
  const tvaAmount = Math.round(montantHT * (tauxTva / 100) * 100) / 100;
  const montantTTC = Math.round((montantHT + tvaAmount) * 100) / 100;

  async function onSubmit(values: InvoiceFormInput) {
    if (values.dateFacture && !isValidFrenchDate(values.dateFacture)) {
      form.setError("dateFacture", { message: "Date invalide (JJ/MM/AAAA)" });
      return;
    }

    const payload = { ...values, dateFacture: formatDateForStorage(values.dateFacture) };
    const result = isEditMode
      ? await updateInvoice.mutateAsync({ id: invoice.id, input: payload })
      : await createInvoice.mutateAsync(payload);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(isEditMode ? "Facture mise a jour." : "Facture enregistree.");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled && (
        <DialogTrigger asChild>
          {trigger ?? (
            <Button variant="gradient">
              <Plus className="size-4" />
              Nouvelle facture
            </Button>
          )}
        </DialogTrigger>
      )}
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Modifier la facture" : "Enregistrer une facture"} - {enseigne}
          </DialogTitle>
          <DialogDescription>
            Recopiez les informations telles qu&apos;elles figurent sur le document papier recu.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="codeFacture"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Code facture</FormLabel>
                  <FormControl>
                    <Input placeholder="DET-2026-001" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="numeroFacture"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Numero facture</FormLabel>
                    <FormControl>
                      <Input placeholder="F-2026-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="codeBon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code du bon</FormLabel>
                    <FormControl>
                      <Input placeholder="BON-2026-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="client"
                render={({ field }) => (
                  <FormItem className="col-span-2 sm:col-span-1">
                    <FormLabel>Client</FormLabel>
                    <FormControl>
                      <Input placeholder="Nom du client" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="telephone"
                render={({ field }) => (
                  <FormItem className="col-span-2 sm:col-span-1">
                    <FormLabel>Telephone</FormLabel>
                    <FormControl>
                      <Input placeholder="Optionnel" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Produits / objet de la facture" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dateFacture"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="JJ/MM/AAAA"
                      inputMode="numeric"
                      maxLength={10}
                      {...field}
                      onChange={(e) => field.onChange(formatDateInput(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="montantHT"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Montant HT</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min={0}
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.valueAsNumber || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tauxTva"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>TVA (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.5"
                        min={0}
                        max={100}
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.valueAsNumber || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="bg-muted/40 flex items-center justify-between rounded-lg border border-border/70 px-4 py-3 text-sm">
              <span className="text-muted-foreground">
                TVA: {formatCurrency(tvaAmount)}
              </span>
              <span className="font-subheading font-semibold">
                Total TTC: {formatCurrency(montantTTC)}
              </span>
            </div>

            <DialogFooter>
              <Button type="submit" variant="gradient" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                {isEditMode ? "Enregistrer les modifications" : "Enregistrer la facture"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
