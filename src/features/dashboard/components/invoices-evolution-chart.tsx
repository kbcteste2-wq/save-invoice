"use client";

import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";

import { ChartCard } from "@/components/shared/chart-card";
import { formatCurrency } from "@/utils/formatters";

const BRAND_GREEN = "#699B12";

interface EvolutionEntry {
  createdAt: string;
  montantTTC: number;
  statut: string;
}

function buildSeries(entries: EvolutionEntry[], days: number) {
  const buckets = new Map<string, number>();
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    buckets.set(key, 0);
  }

  for (const entry of entries) {
    const key = entry.createdAt.slice(0, 10);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + entry.montantTTC);
    }
  }

  return Array.from(buckets.entries()).map(([key, montant]) => ({
    date: key,
    label: new Date(key).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
    montant,
  }));
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  const value = payload?.[0]?.value;
  if (!active || value === undefined) return null;

  return (
    <div className="rounded-lg border border-border/70 bg-popover px-3 py-2 text-xs shadow-md">
      <p className="text-muted-foreground mb-1">{label}</p>
      <p className="font-subheading font-semibold text-foreground">{formatCurrency(value)}</p>
    </div>
  );
}

export function InvoicesEvolutionChart({ entries }: { entries: EvolutionEntry[] }) {
  const data = useMemo(() => buildSeries(entries, 14), [entries]);

  return (
    <ChartCard
      title="Evolution des factures"
      description="Montant total enregistre par jour (14 derniers jours)"
      className="col-span-1 lg:col-span-2"
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="invoiceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={BRAND_GREEN} stopOpacity={0.35} />
                <stop offset="100%" stopColor={BRAND_GREEN} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--border)", strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="montant"
              stroke={BRAND_GREEN}
              strokeWidth={2}
              fill="url(#invoiceGradient)"
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
