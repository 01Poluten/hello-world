"use client";
import { flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props<T> {
  data: T[];
  columns: ColumnDef<T>[];
  isLoading?: boolean;
  /** Kolom yang diberi dropdown filter, mis. status. */
  filters?: { columnId: string; label: string; options: string[] }[];
  className?: string;
}

/** Tabel generik: cari, filter, urutkan, dan paginasi di sisi klien. */
export function DataTable<T>({ data, columns, isLoading, filters, className }: Props<T>) {
  const [search, setSearch] = useState("");
  const table = useReactTable({
    data, columns,
    state: { globalFilter: search },
    onGlobalFilterChange: setSearch,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  const rows = table.getRowModel().rows;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap gap-2">
        <Input aria-label="Cari" placeholder="Cari..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
        {filters?.map((f) => (
          <select key={f.columnId} aria-label={f.label} className="h-10 rounded-lg border bg-background px-3 text-sm"
            onChange={(e) => table.getColumn(f.columnId)?.setFilterValue(e.target.value || undefined)}>
            <option value="">{f.label}: semua</option>
            {f.options.map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
      </div>
      <div className="overflow-x-auto rounded-lg border bg-surface">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id} className="border-b text-left text-muted">
                {group.headers.map((h) => (
                  <th key={h.id} className="whitespace-nowrap px-4 py-3 font-medium">
                    {h.column.getCanSort() ? (
                      <button type="button" onClick={h.column.getToggleSortingHandler()}>
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        {{ asc: " ↑", desc: " ↓" }[h.column.getIsSorted() as string]}
                      </button>
                    ) : flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {isLoading
              ? [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i}><td colSpan={columns.length} className="p-3"><div className="h-6 animate-pulse rounded bg-border" /></td></tr>
                ))
              : rows.map((row) => (
                  <tr key={row.id} className="border-b last:border-0">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="whitespace-nowrap px-4 py-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
        {!isLoading && rows.length === 0 && <EmptyState message="Belum ada data yang cocok." />}
      </div>
      <div className="flex items-center justify-end gap-2 text-sm text-muted">
        <span>Halaman {table.getState().pagination.pageIndex + 1} dari {Math.max(table.getPageCount(), 1)}</span>
        <Button variant="outline" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>Sebelumnya</Button>
        <Button variant="outline" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>Berikutnya</Button>
      </div>
    </div>
  );
}
