"use client";

import { useQuery } from "@tanstack/react-query";

import { getDashboardDataAction } from "@/features/dashboard/actions/dashboard.actions";

export function useDashboardQuery() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: () => getDashboardDataAction(),
  });
}
