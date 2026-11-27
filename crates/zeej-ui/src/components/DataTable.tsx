import { useMemo, useState, type ReactNode } from "react";
import { SearchBar } from "./SearchBar";
import { FilterChips, toggleChip } from "./FilterChips";

export interface TableColumn<T> {
  key: string;
  label: string;
  /** sortable by this column (default false) */
  sortable?: boolean;
  /** right-align (numbers) */
  numeric?: boolean;
  render: (row: T) => ReactNode;
  /** plain-text value used for sorting + searching */
  text?: (row: T) => string;
}

export interface TableFilter {
  id: string;
  label: string;
  /** keep the row when true */
  match: (row: unknown) => boolean;
}

export interface DataTableProps<T> {
  columns: Array<TableColumn<T>>;
  rows: T[];
  /** row key (must be unique) */
  rowKey: (row: T) => string;
  /** pill filters shown above the table */
  filters?: TableFilter[];
  /** search placeholder */
  searchPlaceholder?: string;
  /** rows per page (default 8) */
  pageSize?: number;
  /** hover actions rendered in the last column */
  rowActions?: (row: T) => ReactNode;
  emptyLabel?: string;
}

/**
 * Sortable columns, pill filters, search, hover actions, sober pagination.
 * Headers are 11px uppercase. Key column stays visible.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  filters = [],
  searchPlaceholder = "Search…",
  pageSize = 8,
  rowActions,
  emptyLabel = "No rows match the current filters.",
}: DataTableProps<T>) {
  const [query, setQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [page, setPage] = useState(0);

  const visible = useMemo(() => {
    let out = rows;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      out = out.filter((r) =>
        columns.some((c) => (c.text ? c.text(r) : String(c.render(r) ?? "")).toLowerCase().includes(q)),
      );
    }
    for (const id of activeFilters) {
      const f = filters.find((x) => x.id === id);
      if (f) out = out.filter((r) => f.match(r));
    }
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey);
      if (col?.text) {
        out = [...out].sort((a, b) => {
          const av = col.text?.(a) ?? "";
          const bv = col.text?.(b) ?? "";
          const an = Number(av);
          const bn = Number(bv);
          const cmp = !Number.isNaN(an) && !Number.isNaN(bn) ? an - bn : av.localeCompare(bv);
          return cmp * sortDir;
        });
      }
    }
    return out;
  }, [rows, query, activeFilters, filters, columns, sortKey, sortDir]);

  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const safePage = Math.min(page, pages - 1);
  const pageRows = visible.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const onSort = (col: TableColumn<T>) => {
    if (!col.sortable) return;
    if (sortKey === col.key) setSortDir((d) => (d === 1 ? -1 : 1));
    else {
      setSortKey(col.key);
      setSortDir(1);
    }
    setPage(0);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
        <SearchBar
          placeholder={searchPlaceholder}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(0); }}
          onClear={() => setQuery("")}
        />
        {filters.length > 0 ? (
          <FilterChips
            chips={filters.map((f) => ({ id: f.id, label: f.label }))}
            active={activeFilters}
            onToggle={(id) => { setActiveFilters((a) => toggleChip(a, id)); setPage(0); }}
          />
        ) : null}
      </div>
      <div className="zeej-table-wrap">
        <table className="zeej-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`${c.sortable ? "zeej-sortable" : ""} ${c.numeric ? "num" : ""}`}
                  onClick={() => onSort(c)}
                >
                  {c.label}
                  {sortKey === c.key ? (sortDir === 1 ? " ▲" : " ▼") : ""}
                </th>
              ))}
              {rowActions ? <th style={{ textAlign: "right" }}>Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r) => (
              <tr key={rowKey(r)}>
                {columns.map((c) => (
                  <td key={c.key} className={c.numeric ? "num" : ""}>{c.render(r)}</td>
                ))}
                {rowActions ? (
                  <td>
                    <span className="zeej-row-actions">{rowActions(r)}</span>
                  </td>
                ) : null}
              </tr>
            ))}
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (rowActions ? 1 : 0)} style={{ textAlign: "center", color: "var(--zeej-muted)", padding: 24 }}>
                  {emptyLabel}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className="zeej-pagination">
        <span className="zeej-num">
          {visible.length === 0 ? 0 : safePage * pageSize + 1}–{Math.min(visible.length, (safePage + 1) * pageSize)} of {visible.length}
        </span>
        <button type="button" className="zeej-mini-btn" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>‹ Prev</button>
        <button type="button" className="zeej-mini-btn" disabled={safePage >= pages - 1} onClick={() => setPage(safePage + 1)}>Next ›</button>
      </div>
    </div>
  );
}
