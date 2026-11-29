import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { EmptyState } from './EmptyState';

export interface Column<T> {
  key: string;
  header: string;
  mono?: boolean;
  status?: boolean;
  sortable?: boolean;
  className?: string;
  render?: (row: T) => ReactNode;
}

export interface FilterOption {
  label: string;
  value: string;
  count?: number;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey?: (row: T) => string;
  onRowClick?: (row: T) => void;
  filters?: FilterOption[];
  activeFilter?: string;
  onFilterChange?: (value: string) => void;
  loading?: boolean;
  emptyMessage?: string;
  emptyHint?: string;
}

const cellValue = (row: unknown, key: string) => {
  const value = (row as Record<string, unknown>)[key];
  return value === null || value === undefined ? '' : value;
};

const renderCell = <T,>(row: T, column: Column<T>): ReactNode => {
  if (column.render) return column.render(row);

  const value = cellValue(row, column.key);

  if (column.status && value) {
    return <StatusBadge status={String(value)} />;
  }

  return (
    <span
      className={`${column.mono ? 'font-mono text-xs text-vault-text-secondary' : 'text-sm'} ${column.className || ''}`}
    >
      {value === '' ? '—' : String(value)}
    </span>
  );
};

export function DataTable<T>({
  columns,
  data,
  rowKey,
  onRowClick,
  filters,
  activeFilter,
  onFilterChange,
  loading = false,
  emptyMessage = 'No data found',
  emptyHint,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const sorted = useMemo(() => {
    if (!sortKey) return data;

    return [...data].sort((a, b) => {
      const left = String(cellValue(a, sortKey));
      const right = String(cellValue(b, sortKey));
      const result = left.localeCompare(right, undefined, { numeric: true });
      return sortDirection === 'asc' ? result : -result;
    });
  }, [data, sortKey, sortDirection]);

  const toggleSort = (column: Column<T>) => {
    if (column.sortable === false) return;
    if (sortKey === column.key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(column.key);
      setSortDirection('asc');
    }
  };

  return (
    <div>
      {filters && filters.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {filters.map((filter) => {
            const isActive = filter.value === activeFilter;
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => onFilterChange?.(filter.value)}
                className={`font-mono text-[11px] uppercase tracking-widest px-2.5 py-1 rounded border transition-colors ${
                  isActive
                    ? 'border-vault-green-dim bg-vault-green-dark text-vault-green'
                    : 'border-vault-border text-vault-text-secondary hover:text-vault-text-primary hover:border-vault-text-dim'
                }`}
              >
                {filter.label}
                {filter.count !== undefined && (
                  <span className="ml-1 text-vault-text-dim">({filter.count})</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-vault-border">
              {columns.map((column) => {
                const isSorted = sortKey === column.key;
                return (
                  <th
                    key={column.key}
                    onClick={() => toggleSort(column)}
                    className={`px-3 py-2 font-mono text-[11px] uppercase tracking-widest text-vault-text-secondary whitespace-nowrap select-none ${
                      column.sortable === false ? '' : 'cursor-pointer hover:text-vault-text-primary'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {column.header}
                      {isSorted &&
                        (sortDirection === 'asc' ? (
                          <ChevronUp className="w-3 h-3 text-vault-green" />
                        ) : (
                          <ChevronDown className="w-3 h-3 text-vault-green" />
                        ))}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 5 }).map((_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`} className="border-b border-vault-border/50">
                  {columns.map((column) => (
                    <td key={column.key} className="px-3 py-3">
                      <div className="h-3 rounded bg-vault-bg-tertiary animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading &&
              sorted.map((row, index) => (
                <tr
                  key={rowKey ? rowKey(row) : index}
                  onClick={() => onRowClick?.(row)}
                  className={`border-b border-vault-border/50 transition-colors hover:bg-vault-bg-hover ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {columns.map((column) => (
                    <td key={column.key} className="px-3 py-2.5 align-middle">
                      {renderCell(row, column)}
                    </td>
                  ))}
                </tr>
              ))}

            {!loading && sorted.length === 0 && (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState message={emptyMessage} hint={emptyHint} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
