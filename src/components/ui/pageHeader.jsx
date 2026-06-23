function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-black text-[#0D1B3E] sm:text-3xl">
          {title}
        </h1>

        {subtitle && (
          <p className="mt-1 max-w-2xl text-sm font-semibold leading-6 text-slate-500">
            {subtitle}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export default PageHeader;
