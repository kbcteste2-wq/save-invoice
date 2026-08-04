import { LayoutDashboard, Settings, ShoppingCart, type LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { label: "Client Carrefour", href: "/invoices/carrefour", icon: ShoppingCart },
  { label: "Client Auchan", href: "/invoices/auchan", icon: ShoppingCart },
  { label: "Parametres", href: "/settings", icon: Settings },
];
