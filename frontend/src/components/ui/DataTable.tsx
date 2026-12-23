import type { ReactNode } from 'react'

/** Horizontally scrollable table shell used by every admin list. */
export function DataTable({
  caption,
  columns,
  children,
}: {
  caption: string
  columns: string[]
  children: ReactNode
}) {
  return (
    <div className="relative overflow-x-auto rounded-card border border-line bg-white">
      <table className="w-full min-w-[640px] text-left text-[14px] [&_td]:px-5 [&_td]:py-3 [&_tbody_tr]:border-t [&_tbody_tr]:border-line">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-ivory text-[12px] uppercase tracking-tag text-subtle">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-5 py-4 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
