function StatCard({ title, value, icon: Icon, tone = "blue", helper }) {
  const tones = {
    navy: "bg-[#0D1B3E] text-[#FEEE00]",
    blue: "bg-[#015DF0] text-white",
    yellow: "bg-[#FEEE00] text-[#0D1B3E]",
    green: "bg-emerald-500 text-white",
    purple: "bg-violet-500 text-white",
    red: "bg-red-500 text-white",
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-950/5 sm:p-5">
      <div className="flex items-center gap-4">
        <div
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${
            tones[tone] || tones.blue
          }`}
        >
          {Icon && <Icon size={21} />}
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-bold uppercase tracking-wide text-slate-400">
            {title}
          </p>

          <h3 className="mt-1 truncate text-xl font-black text-[#0D1B3E] sm:text-2xl">
            {value}
          </h3>

          {helper && (
            <p className="mt-1 truncate text-xs font-semibold text-slate-500">
              {helper}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default StatCard;
