import { PageHeader } from "@/components/shared/page-header";
import { InvoiceList } from "@/features/invoices/components/invoice-list";
import { companySettingRepository } from "@/repositories/company-setting.repository";

export default async function AuchanInvoicesPage() {
  const company = await companySettingRepository.getOrCreate();

  return (
    <>
      <PageHeader
        title="Client Auchan"
        description="Enregistrez les factures Auchan recues sur papier et suivez leur statut de paiement."
      />
      <InvoiceList defaultTauxTva={company.tauxTva.toNumber()} enseigne="Auchan" />
    </>
  );
}
