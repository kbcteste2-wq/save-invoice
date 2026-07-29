import type { LucideIcon } from "lucide-react";
import { PackageOpen } from "lucide-react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border/80 bg-muted/20 px-6 py-16 text-center animate-in fade-in-0",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-green-light/20 to-brand-green/20 text-brand-green-dark">
        <Icon className="size-6" />
      </div>
      <div className="space-y-1">
        <p className="font-subheading text-sm font-semibold text-foreground">{title}</p>
        {description && <p className="text-muted-foreground max-w-sm text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}
