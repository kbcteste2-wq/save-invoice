"use client";

import { StatsCardSkeleton, ChartSkeleton } from "@/components/shared/loading-skeleton";
import { StatsGrid } from "@/features/dashboard/components/stats-grid";
import { InvoicesEvolutionChart } from "@/features/dashboard/components/invoices-evolution-chart";
import { RecentInvoices } from "@/features/dashboard/components/recent-invoices";
import { useDashboardQuery } from "@/features/dashboard/hooks/use-dashboard";

export function DashboardContent() {
  const { data, isLoading } = useDashboardQuery();

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <StatsCardSkeleton />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <ChartSkeleton className="lg:col-span-2" />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StatsGrid stats={data.stats} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <InvoicesEvolutionChart entries={data.evolution} />
        <RecentInvoices invoices={data.recent} />
      </div>
    </div>
  );
}
