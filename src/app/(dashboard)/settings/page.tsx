import { PageHeader } from "@/components/shared/page-header";
import { CompanySettingsForm } from "@/features/settings/components/company-settings-form";
import { getCompanySettingAction } from "@/features/settings/actions/company.actions";

export default async function SettingsPage() {
  const company = await getCompanySettingAction();

  return (
    <>
      <PageHeader title="Parametres" description="Informations de l'entreprise." />
      <CompanySettingsForm id={company.id} defaultValues={company} />
    </>
  );
}
