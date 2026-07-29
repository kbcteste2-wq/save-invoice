import { Receipt } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { INVOICE_STATUS_BADGE_VARIANT, INVOICE_STATUS_LABELS } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/utils/formatters";
import type { InvoiceDTO } from "@/features/invoices/services/invoice.service";

export function RecentInvoices({ invoices }: { invoices: InvoiceDTO[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Dernieres factures enregistrees</CardTitle>
      </CardHeader>
      <CardContent>
        {invoices.length === 0 ? (
          <EmptyState icon={Receipt} title="Aucune facture pour le moment" />
        ) : (
          <ul className="divide-y divide-border/60">
            {invoices.map((invoice) => (
              <li key={invoice.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-subheading text-sm font-semibold">{invoice.client}</p>
                  <p className="text-muted-foreground text-xs">
                    {invoice.codeFacture} - {formatDate(invoice.dateFacture)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-medium tabular-nums">
                    {formatCurrency(invoice.montantTTC)}
                  </span>
                  <Badge variant={INVOICE_STATUS_BADGE_VARIANT[invoice.statut]}>
                    {INVOICE_STATUS_LABELS[invoice.statut]}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
