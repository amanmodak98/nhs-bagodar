'use client';

import type { ReactNode } from 'react';

/**
 * AdminTable — wraps a table with mobile-first responsive behaviour.
 *
 * On `< md` the table is hidden and a card list is rendered instead, using
 * the columns in the order provided. Each row renders as a vertical card
 * so no data is hidden on narrow viewports.
 *
 * On `≥ md` the table renders normally with `overflow-x-auto` for graceful
 * overflow if the table is very wide.
 *
 * Usage:
 *   <AdminTable
 *     columns={[
 *       { key: 'date', label: 'Date', render: (r) => r.date, mobileHide: true },
 *       { key: 'title', label: 'Title', render: (r) => r.title },
 *       { key: 'actions', label: 'Actions', render: (r) => <button>…</button> },
 *     ]}
 *     rows={items}
 *     getRowKey={(r) => r.id}
 *     emptyMessage="No items yet."
 *   />
 */
export interface AdminTableColumn<T> {
  key: string;
  label: string;
  /** Render the cell content. */
  render: (row: T) => ReactNode;
  /** Whether to hide this column from the mobile card view (rarely needed). */
  mobileHide?: boolean;
  /** Optional explicit className on the card <dt> wrapper. */
  cardClassName?: string;
  /** Tailwind class on the <th>. */
  headerClassName?: string;
  /** Tailwind class on the <td>. */
  cellClassName?: string;
}

interface AdminTableProps<T> {
  columns: AdminTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string | number;
  emptyMessage?: string;
  /** Show row numbers on the left of each card. */
  showRowIndex?: boolean;
}

export function AdminTable<T>({
  columns,
  rows,
  getRowKey,
  emptyMessage = 'No items yet.',
  showRowIndex,
}: AdminTableProps<T>) {
  const visibleMobileCols = columns.filter((c) => !c.mobileHide);

  return (
    <>
      {/* Mobile: stacked cards */}
      <ul className="md:hidden space-y-3">
        {rows.length === 0 ? (
          <li className="border border-rule p-8 text-center text-slate-500 italic font-display">
            {emptyMessage}
          </li>
        ) : (
          rows.map((row, i) => (
            <li
              key={getRowKey(row)}
              className="border border-rule bg-paper p-4 space-y-2"
            >
              {visibleMobileCols.map((c) => (
                <div key={c.key} className={c.cardClassName ?? 'flex items-baseline gap-3'}>
                  <span className="text-[10px] uppercase tracking-institutional text-amber-600 font-semibold w-24 shrink-0">
                    {c.label}
                  </span>
                  <span className="flex-1 min-w-0 text-sm break-words">{c.render(row)}</span>
                </div>
              ))}
              {showRowIndex && (
                <div className="text-[10px] text-slate-400 mt-1">Row #{i + 1}</div>
              )}
            </li>
          ))
        )}
      </ul>

      {/* Desktop: real table */}
      <div className="hidden md:block border-y border-rule overflow-x-auto overscroll-contain">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink">
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={
                    'text-left py-2 pr-3 font-display text-xs uppercase tracking-institutional ' +
                    (c.headerClassName ?? '')
                  }
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-10 text-center text-slate-500 font-display italic">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={getRowKey(row)} className="border-b border-rule-soft">
                  {columns.map((c) => (
                    <td key={c.key} className={'py-2 pr-3 align-top ' + (c.cellClassName ?? '')}>
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}