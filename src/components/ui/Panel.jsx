function Panel({ children, className = "" }) {
  return (
    <section
      className={`
        rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-950/5
        sm:p-5
        ${className}
      `}
    >
      {children}
    </section>
  );
}

export default Panel;
