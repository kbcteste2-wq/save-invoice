"use client";

import { useMemo, useState } from "react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/shared/data-table";
import { useDebounce } from "@/hooks/use-debounce";
import { useInvoicesQuery } from "@/features/invoices/hooks/use-invoices";
import { getInvoiceColumns } from "@/features/invoices/components/invoice-columns";
import { InvoiceFormDialog } from "@/features/invoices/components/invoice-form-dialog";
import type { InvoiceListQuery } from "@/features/invoices/schemas/invoice.schema";

const PAGE_SIZE = 10;

export function InvoiceList({ defaultTauxTva, enseigne }: { defaultTauxTva: number; enseigne: string }) {
  const [search, setSearch] = useState("");
  const [statut, setStatut] = useState<InvoiceListQuery["statut"]>("ALL");
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebounce(search, 300);

  const query = useInvoicesQuery({ search: debouncedSearch, statut, enseigne, page, pageSize: PAGE_SIZE });
  const columns = useMemo(() => getInvoiceColumns(defaultTauxTva, enseigne), [defaultTauxTva, enseigne]);

  function handleTabChange(value: string) {
    setStatut(value as InvoiceListQuery["statut"]);
    setPage(0);
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(0);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={statut} onValueChange={handleTabChange}>
          <TabsList>
            <TabsTrigger value="ALL">Toutes</TabsTrigger>
            <TabsTrigger value="IMPAYE">Impayees</TabsTrigger>
            <TabsTrigger value="PAYE">Payees</TabsTrigger>
          </TabsList>
        </Tabs>

        <InvoiceFormDialog defaultTauxTva={defaultTauxTva} enseigne={enseigne} />
      </div>

      <DataTable
        columns={columns}
        data={query.data?.items ?? []}
        isLoading={query.isLoading}
        searchValue={search}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Rechercher par code facture, numero facture ou code du bon..."
        emptyTitle="Aucune facture"
        emptyDescription="Enregistrez votre premiere facture a partir d'un document papier recu."
        pagination={{
          pageIndex: page,
          pageCount: query.data?.pageCount ?? 1,
          onPageChange: setPage,
        }}
      />
    </div>
  );
}
