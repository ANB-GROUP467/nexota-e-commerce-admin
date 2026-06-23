function StatusBadge({ status = "Pending" }) {
  const value = String(status).toLowerCase();

  const styles = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    processing: "bg-blue-50 text-blue-700 ring-blue-200",
    shipped: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    cancelled: "bg-red-50 text-red-700 ring-red-200",
    active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    inactive: "bg-slate-100 text-slate-600 ring-slate-200",
  };

  return (
    <span
      className={`
        inline-flex items-center rounded-full px-2.5 py-1 text-xs font-black capitalize ring-1
        ${styles[value] || styles.pending}
      `}
    >
      {status}
    </span>
  );
}

export default StatusBadge;
