function ActionButton({
  children,
  icon: Icon,
  tone = "blue",
  className = "",
  ...props
}) {
  const tones = {
    blue: "bg-[#015DF0] text-white hover:bg-[#0A4CD6]",
    navy: "bg-[#0D1B3E] text-white hover:bg-slate-900",
    yellow: "bg-[#FEEE00] text-[#0D1B3E] hover:bg-yellow-300",
    red: "bg-red-600 text-white hover:bg-red-700",
    white: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  };

  return (
    <button
      type="button"
      className={`
        inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4
        text-sm font-black transition active:scale-[0.98]
        disabled:cursor-not-allowed disabled:opacity-60
        ${tones[tone] || tones.blue}
        ${className}
      `}
      {...props}
    >
      {Icon && <Icon size={17} />}
      {children}
    </button>
  );
}

export default ActionButton;
