function LoadingLine({ active }) {
  if (!active) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-[9999] h-1 overflow-hidden bg-slate-100">
      <div className="h-full w-1/2 animate-[loadingLine_0.9s_ease-in-out_infinite] rounded-r-full bg-gradient-to-r from-[#FEEE00] via-[#38BDF8] to-[#015DF0]" />
    </div>
  );
}

export default LoadingLine;
