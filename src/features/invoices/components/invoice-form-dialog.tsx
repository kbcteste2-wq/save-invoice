"use client";

import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CalendarIcon, Loader2, Plus } from "lucide-react";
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
import { invoiceFormSchema, type InvoiceFormInput } from "@/features/invoices/schemas/invoice.schema";
import type { InvoiceDTO } from "@/features/invoices/services/invoice.service";
import { useCreateInvoice, useUpdateInvoice } from "@/features/invoices/hooks/use-invoices";
import { formatCurrency } from "@/utils/formatters";

interface InvoiceFormDialogProps {
  invoice?: InvoiceDTO;
  defaultTauxTva: number;
  fixedClient?: string;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function toDefaultValues(
  invoice: InvoiceDTO | undefined,
  defaultTauxTva: number,
  fixedClient?: string,
): InvoiceFormInput {
  if (!invoice) {
    return {
      codeFacture: "",
      numeroFacture: "",
      codeBon: "",
      client: fixedClient ?? "",
      telephone: "",
      description: "",
      dateFacture: new Date().toISOString().slice(0, 10),
      montantHT: 0,
      tauxTva: defaultTauxTva,
    };
  }

  const tauxTva = invoice.montantHT > 0 ? Math.round((invoice.tva / invoice.montantHT) * 100) : defaultTauxTva;

  return {
    codeFacture: invoice.codeFacture,
    numeroFacture: invoice.numeroFacture,
    codeBon: invoice.codeBon,
    client: invoice.client,
    telephone: invoice.telephone ?? "",
    description: invoice.description ?? "",
    dateFacture: invoice.dateFacture.slice(0, 10),
    montantHT: invoice.montantHT,
    tauxTva,
  };
}

export function InvoiceFormDialog({
  invoice,
  defaultTauxTva,
  fixedClient,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
}: InvoiceFormDialogProps) {
  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? setControlledOpen! : setInternalOpen;
  const isEditMode = !!invoice;
  const createInvoice = useCreateInvoice();
  const updateInvoice = useUpdateInvoice();
  const isSubmitting = createInvoice.isPending || updateInvoice.isPending;

  const form = useForm<InvoiceFormInput>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: toDefaultValues(invoice, defaultTauxTva, fixedClient),
  });

  useEffect(() => {
    if (open) {
      form.reset(toDefaultValues(invoice, defaultTauxTva, fixedClient));
    }
  }, [open, invoice, defaultTauxTva, fixedClient, form]);

  const montantHT = form.watch("montantHT") || 0;
  const tauxTva = form.watch("tauxTva") || 0;
  const tvaAmount = Math.round(montantHT * (tauxTva / 100) * 100) / 100;
  const montantTTC = Math.round((montantHT + tvaAmount) * 100) / 100;

  async function onSubmit(values: InvoiceFormInput) {
    const result = isEditMode
      ? await updateInvoice.mutateAsync({ id: invoice.id, input: values })
      : await createInvoice.mutateAsync(values);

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
          <DialogTitle>{isEditMode ? "Modifier la facture" : "Enregistrer une facture"}</DialogTitle>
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
                      <Input placeholder="Nom du client" disabled={!!fixedClient} {...field} />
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
                    <div className="relative">
                      <Input
                        type="date"
                        className="pr-9"
                        {...field}
                        ref={(el) => {
                          field.ref(el);
                          dateInputRef.current = el;
                        }}
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => dateInputRef.current?.showPicker?.()}
                        className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2"
                      >
                        <CalendarIcon className="size-4" />
                      </button>
                    </div>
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
