"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

interface StatsCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  formatter?: (value: number) => string;
  trend?: {
    value: number;
    label?: string;
  };
  accent?: "green" | "orange" | "tomato" | "eggplant" | "pepper";
  className?: string;
}

const accentStyles: Record<NonNullable<StatsCardProps["accent"]>, string> = {
  green: "from-brand-green-light/15 to-brand-green-dark/10 text-brand-green-dark",
  orange: "from-brand-orange-light/20 to-brand-orange-dark/10 text-brand-orange-dark",
  tomato: "from-brand-tomato/15 to-brand-tomato/5 text-brand-tomato",
  eggplant: "from-brand-eggplant/15 to-brand-eggplant/5 text-brand-eggplant",
  pepper: "from-brand-pepper/25 to-brand-pepper/5 text-brand-orange-dark",
};

function useCountUp(target: number, active: boolean, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    let frame: number;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active, duration]);

  return value;
}

export function StatsCard({
  label,
  value,
  icon: Icon,
  formatter = (v) => Math.round(v).toLocaleString("fr-FR"),
  trend,
  accent = "green",
  className,
}: StatsCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const animated = useCountUp(value, inView);
  const isPositive = (trend?.value ?? 0) >= 0;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <Card className={cn("relative overflow-hidden p-0", className)}>
        <div
          className={cn(
            "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-60",
            accentStyles[accent],
          )}
        />
        <div className="relative flex items-start justify-between gap-3 p-5">
          <div className="space-y-1.5">
            <p className="text-muted-foreground text-xs font-semibold font-subheading uppercase tracking-wide">
              {label}
            </p>
            <p className="font-heading text-2xl font-bold text-foreground tabular-nums">
              {formatter(animated)}
            </p>
            {trend && (
              <div
                className={cn(
                  "flex items-center gap-1 text-xs font-medium",
                  isPositive ? "text-success" : "text-destructive",
                )}
              >
                {isPositive ? (
                  <ArrowUpRight className="size-3.5" />
                ) : (
                  <ArrowDownRight className="size-3.5" />
                )}
                <span>{Math.abs(trend.value).toFixed(1)}%</span>
                {trend.label && <span className="text-muted-foreground">{trend.label}</span>}
              </div>
            )}
          </div>
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br shadow-sm",
              accentStyles[accent],
            )}
          >
            <Icon className="size-5" />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
