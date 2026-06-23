function PageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
  children,
  className = "",
}) {
  return (
    <div
      className={[
        "mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className,
      ].join(" ")}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-xs font-black uppercase tracking-[0.18em] text-slate-400">
            {eyebrow}
          </p>
        )}

        <h1 className="truncate text-2xl font-black tracking-tight text-[#0D1B3E] sm:text-3xl">
          {title}
        </h1>

        {subtitle && (
          <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-slate-500">
            {subtitle}
          </p>
        )}
      </div>

      {(actions || children) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions || children}
        </div>
      )}
    </div>
  );
}

export default PageHeader;
