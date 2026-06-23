import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
} from "lucide-react";

function Topbar({ user, searchQuery, onSearchChange, onMenuClick, onLogout }) {
  const initial = (user?.name || user?.email || "A").slice(0, 1).toUpperCase();
  const displayName = user?.name || "Nexota Admin";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 px-3 py-3 shadow-sm shadow-slate-950/[0.03] backdrop-blur-xl sm:px-5 lg:px-8 xl:px-10">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-[#0D1B3E] transition hover:border-slate-300 hover:bg-slate-50 active:scale-95 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
              Good Morning
            </p>
            <h2 className="truncate text-base font-black leading-tight text-[#0D1B3E] sm:text-lg">
              {displayName}
            </h2>
          </div>

          <button
            type="button"
            className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-[#0D1B3E] transition hover:border-slate-300 hover:bg-slate-50 active:scale-95 sm:hidden"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
          </button>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-3 lg:justify-end">
          <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-500 transition focus-within:border-[#015DF0] focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 lg:max-w-[520px]">
            <Search size={18} className="shrink-0" />

            <input
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search products, orders, brands..."
              className="h-full min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400"
            />
          </label>

          <button
            type="button"
            className="relative hidden h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-[#0D1B3E] transition hover:border-slate-300 hover:bg-slate-50 active:scale-95 sm:grid"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
          </button>

          <div className="hidden min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm transition hover:border-slate-300 md:flex">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#0D1B3E] text-sm font-black text-[#FEEE00]">
              {initial}
            </div>

            <div className="min-w-0">
              <p className="max-w-32 truncate text-sm font-black leading-tight text-slate-900 xl:max-w-44">
                {user?.name || "Admin"}
              </p>
              <p className="flex items-center gap-1 text-xs font-bold text-slate-400">
                <ShieldCheck size={12} className="shrink-0" />
                <span className="truncate">{user?.role || "admin"}</span>
              </p>
            </div>

            <ChevronDown size={16} className="shrink-0 text-slate-400" />
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="hidden h-11 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-extrabold text-slate-600 transition hover:border-red-100 hover:bg-red-50 hover:text-red-600 active:scale-[0.98] xl:flex"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
