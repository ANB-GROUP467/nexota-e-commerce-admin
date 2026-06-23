import { useMemo, useState } from "react";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";

const BRAND_NAVY = "#0D1B3E";
const BRAND_BLUE = "#015DF0";
const BRAND_YELLOW = "#FEEE00";

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  if (hour < 21) return "Good Evening";

  return "Good Night";
};

function Topbar({
  user,
  searchQuery = "",
  onSearchChange,
  onMenuClick,
  onLogout,
  onNotificationClick,
  onProfileClick,
  title,
  subtitle,
  searchPlaceholder = "Search products, orders, brands...",
  notifications = [],
  notificationCount,
  showSearch = true,
  showNotifications = true,
  showProfile = true,
  showLogout = true,
  actions,
}) {
  const [profileOpen, setProfileOpen] = useState(false);

  const displayName = user?.name || user?.fullName || "Nexota Admin";
  const displayEmail = user?.email || "";
  const role = user?.role || "admin";
  const avatar = user?.avatar || user?.photo || "";
  const initial = (displayName || displayEmail || "A")
    .slice(0, 1)
    .toUpperCase();

  const count = useMemo(() => {
    if (typeof notificationCount === "number") return notificationCount;
    if (Array.isArray(notifications)) return notifications.length;
    return 0;
  }, [notificationCount, notifications]);

  const greeting = title || getGreeting();
  const heading = subtitle || displayName;

  const handleProfileClick = () => {
    setProfileOpen((value) => !value);
    onProfileClick?.();
  };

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
              {greeting}
            </p>
            <h2 className="truncate text-base font-black leading-tight text-[#0D1B3E] sm:text-lg">
              {heading}
            </h2>
          </div>

          {showNotifications && (
            <button
              type="button"
              onClick={onNotificationClick}
              className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-[#0D1B3E] transition hover:border-slate-300 hover:bg-slate-50 active:scale-95 sm:hidden"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {count > 0 && (
                <span className="absolute right-1.5 top-1.5 grid min-h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white ring-2 ring-white">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </button>
          )}
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-3 lg:justify-end">
          {showSearch && (
            <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-500 transition focus-within:border-[#015DF0] focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 lg:max-w-[520px]">
              <Search size={18} className="shrink-0" />

              <input
                value={searchQuery}
                onChange={(event) => onSearchChange?.(event.target.value)}
                placeholder={searchPlaceholder}
                className="h-full min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder:text-slate-400"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange?.("")}
                  className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </label>
          )}

          {actions && (
            <div className="hidden shrink-0 items-center gap-2 lg:flex">
              {actions}
            </div>
          )}

          {showNotifications && (
            <button
              type="button"
              onClick={onNotificationClick}
              className="relative hidden h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-[#0D1B3E] transition hover:border-slate-300 hover:bg-slate-50 active:scale-95 sm:grid"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {count > 0 && (
                <span className="absolute right-1.5 top-1.5 grid min-h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white ring-2 ring-white">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </button>
          )}

          {showProfile && (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={handleProfileClick}
                className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm transition hover:border-slate-300 active:scale-[0.98]"
              >
                <div
                  className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full text-sm font-black"
                  style={{
                    backgroundColor: avatar ? "transparent" : BRAND_NAVY,
                    color: BRAND_YELLOW,
                  }}
                >
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initial
                  )}
                </div>

                <div className="min-w-0 text-left">
                  <p className="max-w-32 truncate text-sm font-black leading-tight text-slate-900 xl:max-w-44">
                    {displayName}
                  </p>
                  <p className="flex items-center gap-1 text-xs font-bold text-slate-400">
                    <ShieldCheck size={12} className="shrink-0" />
                    <span className="truncate">{role}</span>
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className={`shrink-0 text-slate-400 transition ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-950/10">
                  <div className="border-b border-slate-100 p-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full text-sm font-black"
                        style={{
                          backgroundColor: avatar ? "transparent" : BRAND_NAVY,
                          color: BRAND_YELLOW,
                        }}
                      >
                        {avatar ? (
                          <img
                            src={avatar}
                            alt={displayName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          initial
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-black text-slate-900">
                          {displayName}
                        </p>
                        <p className="truncate text-xs font-bold text-slate-400">
                          {displayEmail || role}
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onProfileClick?.();
                    }}
                    className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                  >
                    <UserRound size={16} />
                    Profile
                  </button>

                  {showLogout && (
                    <button
                      type="button"
                      onClick={onLogout}
                      className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {showLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="hidden h-11 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-extrabold text-slate-600 transition hover:border-red-100 hover:bg-red-50 hover:text-red-600 active:scale-[0.98] xl:flex"
            >
              <LogOut size={17} />
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
