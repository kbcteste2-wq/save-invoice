import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { INVOICE_STATUS_BADGE_VARIANT, INVOICE_STATUS_LABELS } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/utils/formatters";
import type { InvoiceDTO } from "@/features/invoices/services/invoice.service";
import { InvoiceRowActions } from "@/features/invoices/components/invoice-row-actions";

export function getInvoiceColumns(defaultTauxTva: number, enseigne: string): ColumnDef<InvoiceDTO>[] {
  return [
    {
      accessorKey: "codeFacture",
      header: "Code facture",
      cell: ({ row }) => <span className="font-subheading font-semibold">{row.original.codeFacture}</span>,
    },
    {
      accessorKey: "numeroFacture",
      header: "Numero facture",
    },
    {
      accessorKey: "codeBon",
      header: "Code du bon",
    },
    {
      accessorKey: "client",
      header: "Client",
    },
    {
      accessorKey: "dateFacture",
      header: "Date",
      cell: ({ row }) => formatDate(row.original.dateFacture),
    },
    {
      accessorKey: "montantTTC",
      header: "Montant TTC",
      cell: ({ row }) => <span className="tabular-nums">{formatCurrency(row.original.montantTTC)}</span>,
    },
    {
      accessorKey: "statut",
      header: "Statut",
      cell: ({ row }) => (
        <Badge variant={INVOICE_STATUS_BADGE_VARIANT[row.original.statut]}>
          {INVOICE_STATUS_LABELS[row.original.statut]}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <InvoiceRowActions invoice={row.original} defaultTauxTva={defaultTauxTva} enseigne={enseigne} />
      ),
    },
  ];
}
