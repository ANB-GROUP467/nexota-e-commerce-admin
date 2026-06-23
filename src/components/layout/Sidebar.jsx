import { useState } from "react";
import { NavLink } from "react-router-dom";
import { LogOut, X } from "lucide-react";
import { adminNavigation } from "../../constants/navigation";
import { BRAND } from "../../constants/brand";
import logoSrc from "../../../public/logo.png";

const LOGO_FALLBACKS = [BRAND.logo, "/logo.png", "/nexota-logo.png"].filter(
  Boolean,
);

function Sidebar({ open, onClose, onLogout }) {
  const [logoIndex, setLogoIndex] = useState(0);

  const visibleNavigation = adminNavigation.filter((item) => {
    const key = `${item.id || ""} ${item.label || ""} ${item.path || ""}`
      .toLowerCase()
      .trim();

    return !key.includes("coupon");
  });

  const handleLogoError = () => {
    setLogoIndex((current) => {
      const next = current + 1;
      return next < LOGO_FALLBACKS.length ? next : current;
    });
  };

  return (
    <aside
      className={[
        "fixed inset-y-0 left-0 z-50 flex w-[min(88vw,288px)] flex-col",
        "border-r border-slate-200/80 bg-white/95 px-4 py-5 shadow-2xl shadow-slate-950/10 backdrop-blur-xl",
        "transition-transform duration-300 ease-out lg:translate-x-0 lg:shadow-none",
        open ? "translate-x-0" : "-translate-x-full",
      ].join(" ")}
    >
      <div className="flex min-h-12 items-center gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-slate-50 ring-1 ring-slate-200">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={BRAND.name}
              onError={handleLogoError}
              className="h-10 w-10 object-contain"
            />
          ) : (
            <span className="text-lg font-black text-[#015DF0]">
              {(BRAND.name || "N").slice(0, 1)}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <h1 className="truncate text-xl font-black leading-tight text-[#0D1B3E]">
            {BRAND.name}
          </h1>
          <p className="truncate text-xs font-black uppercase tracking-[0.18em] text-slate-400">
            Admin Panel
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-[#0D1B3E] active:scale-95 lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="mt-8 grid gap-1.5 overflow-y-auto overscroll-contain pr-1">
        {visibleNavigation.map((item, index) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === "/"}
              onClick={onClose}
              style={{ animationDelay: `${80 + index * 35}ms` }}
              className={({ isActive }) =>
                [
                  "group flex h-12 items-center gap-3 rounded-xl px-3 text-sm font-extrabold",
                  "transition duration-200 ease-out animate-[sidebarItem_420ms_cubic-bezier(0.22,1,0.36,1)_both]",
                  isActive
                    ? "bg-[#015DF0] text-white shadow-lg shadow-blue-600/20"
                    : "text-slate-600 hover:translate-x-1 hover:bg-slate-100 hover:text-[#0D1B3E]",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={[
                      "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition",
                      isActive
                        ? "bg-white/15 text-white"
                        : "bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-[#015DF0]",
                    ].join(" ")}
                  >
                    <Icon size={18} />
                  </span>

                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onLogout}
          className="flex h-12 w-full items-center gap-3 rounded-xl px-3 text-sm font-extrabold text-red-600 transition hover:bg-red-50 active:scale-[0.99]"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-red-50">
            <LogOut size={18} />
          </span>
          Logout
        </button>
      </div>

      <style>
        {`
          @keyframes sidebarItem {
            from {
              opacity: 0;
              transform: translateX(-10px);
            }

            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
        `}
      </style>
    </aside>
  );
}

export default Sidebar;
