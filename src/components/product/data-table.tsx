"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowUpDown, Search } from "lucide-react";

export type DataColumn<T> = {
  key: string;
  header: string;
  sortable?: boolean;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
};

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  emptyLabel = "No rows yet.",
  searchable = true,
  searchPlaceholder = "Search…",
}: {
  columns: Array<DataColumn<T>>;
  rows: T[];
  emptyLabel?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [asc, setAsc] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows;
    if (q) {
      list = rows.filter((row) =>
        columns.some((c) => {
          const raw = c.sortValue?.(row) ?? String(c.render(row) ?? "");
          return String(raw).toLowerCase().includes(q);
        }),
      );
    }
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey);
      if (col?.sortValue) {
        list = [...list].sort((a, b) => {
          const av = col.sortValue!(a);
          const bv = col.sortValue!(b);
          if (av < bv) return asc ? -1 : 1;
          if (av > bv) return asc ? 1 : -1;
          return 0;
        });
      }
    }
    return list;
  }, [rows, query, sortKey, asc, columns]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#0b152a]/[0.08] bg-[#ffffff]/90">
      {searchable ? (
        <div className="flex items-center gap-2 border-b border-[#0b152a]/[0.08] px-3 py-2.5">
          <Search className="h-3.5 w-3.5 text-[#6b7280]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-[13px] text-[var(--fg-1)] outline-none placeholder:text-[#6b7280]"
          />
        </div>
      ) : null}
      <div className="max-h-[420px] overflow-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-[13px]">
          <thead className="sticky top-0 z-10 bg-[var(--ink-3)]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="border-b border-[#0b152a]/[0.08] px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#6b7280]"
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-[var(--fg-1)]"
                      onClick={() => {
                        if (sortKey === col.key) setAsc((v) => !v);
                        else {
                          setSortKey(col.key);
                          setAsc(true);
                        }
                      }}
                    >
                      {col.header}
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-3 py-8 text-center text-[#5a6479]"
                >
                  {emptyLabel}
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-[#0b152a]/[0.04] transition hover:bg-[#0b152a]/[0.03]"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 py-3 text-[#3a4660]">
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
