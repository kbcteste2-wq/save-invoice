import { AlertTriangle, CheckCircle2, CircleDollarSign, Wallet } from "lucide-react";

import { StatsCard } from "@/components/shared/stats-card";
import { formatCurrency } from "@/utils/formatters";

interface StatsGridProps {
  stats: {
    impayees: number;
    payees: number;
    totalDu: number;
    totalEncaisse: number;
  };
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        label="Factures impayees"
        value={stats.impayees}
        icon={AlertTriangle}
        accent="pepper"
      />
      <StatsCard
        label="Montant du"
        value={stats.totalDu}
        icon={Wallet}
        formatter={(v) => formatCurrency(v)}
        accent="tomato"
      />
      <StatsCard
        label="Factures payees"
        value={stats.payees}
        icon={CheckCircle2}
        accent="green"
      />
      <StatsCard
        label="Montant encaisse"
        value={stats.totalEncaisse}
        icon={CircleDollarSign}
        formatter={(v) => formatCurrency(v)}
        accent="green"
      />
    </div>
  );
}
