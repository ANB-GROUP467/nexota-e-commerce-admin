import EmptyState from "./EmptyState";

function DataTable({
  columns = [],
  rows = [],
  emptyTitle = "No data found",
  emptySubtitle = "Records will appear here once available.",
}) {
  if (!rows.length) {
    return <EmptyState title={emptyTitle} subtitle={emptySubtitle} />;
  }

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[760px] border-collapse">
        <thead>
          <tr className="bg-slate-50">
            {columns.map((column) => (
              <th
                key={column.key || column.label}
                className="border-b border-slate-200 px-4 py-3 text-left text-xs font-black uppercase tracking-wide text-slate-500"
              >
                {column.label || column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={row.id || rowIndex}
              className="transition hover:bg-slate-50/80"
            >
              {columns.map((column, columnIndex) => {
                const key = column.key || column;
                const content =
                  typeof column.render === "function"
                    ? column.render(row, rowIndex)
                    : (row[key] ?? row[columnIndex] ?? "-");

                return (
                  <td
                    key={key}
                    className="border-b border-slate-100 px-4 py-4 align-middle text-sm font-semibold text-slate-700"
                  >
                    {content}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
