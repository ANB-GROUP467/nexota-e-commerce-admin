import { Inbox } from "lucide-react";

function EmptyState({
  title = "No data found",
  subtitle = "Records will appear here once available.",
  action,
}) {
  return (
    <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#FEEE00] text-[#0D1B3E]">
        <Inbox size={26} />
      </div>

      <h3 className="mt-5 text-lg font-black text-[#0D1B3E]">{title}</h3>

      <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-slate-500">
        {subtitle}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
