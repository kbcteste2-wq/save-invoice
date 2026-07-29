import { PageHeader } from "@/components/shared/page-header";
import { DashboardContent } from "@/features/dashboard/components/dashboard-content";

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Tableau de bord"
        description="Vue d'ensemble des factures enregistrees."
      />
      <DashboardContent />
    </>
  );
}
