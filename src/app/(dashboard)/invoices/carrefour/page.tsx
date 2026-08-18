import { PageHeader } from "@/components/shared/page-header";
import { InvoiceList } from "@/features/invoices/components/invoice-list";
import { companySettingRepository } from "@/repositories/company-setting.repository";

export default async function CarrefourInvoicesPage() {
  const company = await companySettingRepository.getOrCreate();

  return (
    <>
      <PageHeader
        title="Client Carrefour"
        description="Enregistrez les factures Carrefour recues sur papier et suivez leur statut de paiement."
      />
      <InvoiceList defaultTauxTva={company.tauxTva.toNumber()} enseigne="Carrefour" />
    </>
  );
}
