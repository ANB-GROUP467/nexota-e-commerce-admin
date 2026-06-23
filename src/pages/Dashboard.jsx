import { useMemo } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  PackageCheck,
  ShoppingBag,
  Star,
  Users,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import { formatMoney, formatNumber } from "../utils/format";
import { getTitle, normalizeOrder } from "../utils/normalize";

// ─── Constants ────────────────────────────────────────────────────────────────

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const MONTHS_SHORT = [
  "J",
  "F",
  "M",
  "A",
  "M",
  "J",
  "J",
  "A",
  "S",
  "O",
  "N",
  "D",
];

const STATUS_TONE = {
  Pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  Processing: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  Shipped: "bg-violet-50 text-violet-700 ring-1 ring-violet-200",
  Delivered: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Completed: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Cancelled: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
};

const ORDER_STATUS_GROUPS = [
  {
    label: "Completed",
    statuses: ["Delivered", "Completed"],
    color: "#22C55E",
  },
  {
    label: "Active",
    statuses: ["Pending", "Processing", "Shipped"],
    color: "#015DF0",
  },
  { label: "Cancelled", statuses: ["Cancelled"], color: "#F97316" },
];

const SPARKLINE_PATHS = [
  "M4 78 C34 62 50 58 74 76 C96 94 113 91 132 54 C150 18 170 20 188 58 C207 98 231 71 252 54 C274 36 294 34 316 27",
  "M4 74 C31 58 54 51 78 73 C104 98 119 92 140 48 C159 10 180 18 201 57 C221 91 244 78 262 55 C282 29 296 30 316 23",
  "M4 75 C29 61 51 52 73 69 C97 87 114 95 135 73 C158 49 166 10 195 27 C226 45 218 88 252 72 C274 61 288 36 316 27",
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getOrderItems(order) {
  if (Array.isArray(order.items)) return order.items;
  if (Array.isArray(order.products)) return order.products;
  if (Array.isArray(order.orderItems)) return order.orderItems;
  return [order];
}

function getProductKey(item) {
  return (
    item.productId ||
    item.product_id ||
    item.id ||
    item.slug ||
    item.productTitle ||
    item.title ||
    item.product ||
    ""
  )
    .toString()
    .trim()
    .toLowerCase();
}

// ─── Sparkline ────────────────────────────────────────────────────────────────

function Sparkline({ color, fill, variant = 0 }) {
  const d = SPARKLINE_PATHS[variant % SPARKLINE_PATHS.length];
  return (
    <svg
      viewBox="0 0 320 104"
      className="h-16 w-full overflow-visible"
      aria-hidden="true"
    >
      <path d={`${d} L316 104 L4 104 Z`} fill={fill} opacity="0.6" />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}

// ─── Metric Card ─────────────────────────────────────────────────────────────

function MetricCard({
  icon: Icon,
  title,
  value,
  trend,
  trendUp = true,
  color,
  fill,
  variant,
  delay,
}) {
  const TrendIcon = trendUp ? ArrowUpRight : ArrowDownRight;
  return (
    <article
      className="db-card flex flex-col rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.07)] sm:p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl sm:h-11 sm:w-11"
            style={{ backgroundColor: color }}
          >
            <Icon size={18} className="text-white" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-black uppercase tracking-widest text-slate-400 sm:text-[11px]">
              {title}
            </p>
            <p className="mt-0.5 text-xl font-black leading-none text-[#0D1B3E] sm:text-2xl">
              {value}
            </p>
          </div>
        </div>
        <span
          className={`flex shrink-0 items-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-black sm:px-2.5 sm:text-xs ${
            trendUp
              ? "bg-emerald-50 text-emerald-600"
              : "bg-red-50 text-red-600"
          }`}
        >
          <TrendIcon size={12} />
          {trend}
        </span>
      </div>
      <div className="mt-3">
        <Sparkline color={color} fill={fill} variant={variant} />
      </div>
    </article>
  );
}

// ─── Revenue Chart ────────────────────────────────────────────────────────────

function RevenueChart({ revenueSeries, orderSeries }) {
  const maxValue = Math.max(...revenueSeries, ...orderSeries, 1);
  const orderPoints = orderSeries
    .map((v, i) => `${20 + i * 57},${248 - (v / maxValue) * 190}`)
    .join(" ");

  return (
    <>
      {/* Mobile: simplified 6-month view */}
      <div className="mt-5 block sm:hidden overflow-x-auto pb-1">
        <svg
          viewBox="0 0 360 200"
          className="w-full"
          aria-label="Revenue chart"
        >
          {[50, 100, 150].map((y) => (
            <line
              key={y}
              x1="0"
              x2="360"
              y1={y}
              y2={y}
              stroke="#F1F5F9"
              strokeWidth="1"
            />
          ))}
          {revenueSeries.slice(0, 12).map((value, i) => {
            const h = Math.max(8, (value / maxValue) * 140);
            const x = 10 + i * 28;
            return (
              <g key={`${MONTHS_SHORT[i]}-${i}`}>
                <rect
                  x={x}
                  y={30}
                  width={16}
                  height={148}
                  rx="5"
                  fill="#F8FAFC"
                />
                <rect
                  x={x}
                  y={178 - h}
                  width={16}
                  height={h}
                  rx="5"
                  fill="#015DF0"
                  opacity="0.85"
                />
                <text
                  x={x + 8}
                  y="196"
                  textAnchor="middle"
                  fontSize="9"
                  fill="#94A3B8"
                  fontWeight="700"
                >
                  {MONTHS_SHORT[i]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Desktop: full chart */}
      <div className="mt-6 hidden overflow-x-auto pb-1 sm:block">
        <svg
          viewBox="0 0 704 280"
          className="min-w-[580px] w-full"
          aria-label="Revenue and orders chart"
        >
          {[55, 110, 165, 220].map((y) => (
            <line
              key={y}
              x1="0"
              x2="704"
              y1={y}
              y2={y}
              stroke="#F1F5F9"
              strokeWidth="1"
            />
          ))}
          {revenueSeries.map((value, i) => {
            const h = Math.max(10, (value / maxValue) * 195);
            const x = 12 + i * 57;
            const y = 248 - h;
            return (
              <g key={`${MONTHS[i]}-${i}`}>
                <rect
                  x={x}
                  y={50}
                  width={22}
                  height={198}
                  rx="6"
                  fill="#F8FAFC"
                />
                <rect
                  x={x}
                  y={y}
                  width={22}
                  height={h}
                  rx="6"
                  fill="#015DF0"
                  opacity="0.85"
                />
                <text
                  x={x + 11}
                  y="270"
                  textAnchor="middle"
                  fontSize="11"
                  fill="#94A3B8"
                  fontWeight="700"
                >
                  {MONTHS[i]}
                </text>
              </g>
            );
          })}
          <polyline
            points={orderPoints}
            fill="none"
            stroke="#FEEE00"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3.5"
          />
          {orderSeries.map((v, i) => (
            <circle
              key={i}
              cx={20 + i * 57}
              cy={248 - (v / maxValue) * 190}
              r="4"
              fill="#FEEE00"
              stroke="white"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>
    </>
  );
}

// ─── Sales Donut ─────────────────────────────────────────────────────────────

function SalesDonut({ items, total }) {
  const r = 70;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="relative mx-auto mt-5 aspect-square w-full max-w-[200px] sm:max-w-[240px]">
      <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
        <circle
          cx="110"
          cy="110"
          r={r}
          fill="none"
          stroke="#F1F5F9"
          strokeWidth="28"
        />
        {items.map((item) => {
          const dash = total ? (item.value / total) * circ : 0;
          const el = (
            <circle
              key={item.label}
              cx="110"
              cy="110"
              r={r}
              fill="none"
              stroke={item.color}
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="round"
              strokeWidth="28"
            />
          );
          offset += dash;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Total
          </p>
          <p className="mt-0.5 text-2xl font-black text-[#0D1B3E] sm:text-3xl">
            {formatNumber(total)}
          </p>
          <p className="text-[11px] font-semibold text-slate-400">orders</p>
        </div>
      </div>
    </div>
  );
}

// ─── Catalog Bars ─────────────────────────────────────────────────────────────

function CatalogBars({ bars, maxVal }) {
  return (
    <div className="mt-5 flex items-end justify-between gap-2">
      {bars.map(([label, value, color]) => {
        const pct = maxVal ? (Number(value) / maxVal) * 100 : 0;
        return (
          <div
            key={label}
            className="flex flex-1 flex-col items-center gap-1.5"
          >
            <p className="text-xs font-black text-[#0D1B3E]">
              {formatNumber(Number(value))}
            </p>
            <div className="flex h-28 w-full items-end rounded-xl bg-slate-50 px-1.5 pb-1.5 sm:h-36">
              <div
                className="w-full rounded-lg transition-all duration-700"
                style={{
                  height: `${Math.max(pct, 4)}%`,
                  backgroundColor: color,
                }}
              />
            </div>
            <p className="text-center text-[9px] font-black uppercase tracking-wide text-slate-400 sm:text-[10px]">
              {label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

// ─── Order Card (mobile) ──────────────────────────────────────────────────────

function OrderCard({ order }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#015DF0]">
        <ShoppingBag size={15} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-black text-[#0D1B3E]">
          {order.product}
        </p>
        <p className="mt-0.5 truncate text-xs font-semibold text-slate-400">
          {order.customer}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <span className="font-black text-sm text-[#0D1B3E]">
            {order.price}
          </span>
          <span className="text-xs text-slate-400">×{order.quantity}</span>
          <span
            className={`ml-auto rounded-lg px-2 py-0.5 text-[11px] font-black ${STATUS_TONE[order.status] || "bg-slate-100 text-slate-600"}`}
          >
            {order.status}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Shared wrappers ──────────────────────────────────────────────────────────

function Card({ children, delay, className = "" }) {
  return (
    <article
      className={`db-card rounded-2xl bg-white shadow-[0_2px_12px_rgba(15,23,42,0.07)] ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </article>
  );
}

function CardHeader({ title, action }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-black text-[#0D1B3E] sm:text-lg">
        {title}
      </h2>
      {action}
    </div>
  );
}

function PeriodSelect() {
  return (
    <select className="h-8 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-[11px] font-black text-slate-600 outline-none transition focus:border-[#015DF0] sm:h-9 sm:px-3 sm:text-xs">
      <option>Yearly</option>
      <option>Monthly</option>
      <option>Weekly</option>
    </select>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({ data }) {
  const dashboard = useMemo(() => {
    const orders = (data?.orders ?? []).map(normalizeOrder);
    const products = data?.products ?? [];
    const delivered = orders.filter((o) =>
      ["Delivered", "Completed"].includes(o.status),
    );
    const revenue = delivered.reduce((s, o) => s + Number(o.total || 0), 0);
    const customers = new Set(orders.map((o) => o.email).filter(Boolean)).size;
    const recommended = products.filter((p) => p.recommended).length;
    const featured = products.filter((p) => p.featured).length;

    const productSales = new Map();
    orders.forEach((order) => {
      getOrderItems(order).forEach((item) => {
        const key = getProductKey(item);
        const qty = Number(item.quantity || item.qty || item.count || 1);
        if (key) productSales.set(key, (productSales.get(key) || 0) + qty);
      });
    });

    const revenueSeries = MONTHS.map((_, i) => {
      const mo = delivered.filter((o) => {
        const d = new Date(o.createdAt || o.date || o.created_at);
        return !isNaN(d) && d.getMonth() === i;
      });
      return mo.reduce((s, o) => s + Number(o.total || 0), 0);
    });

    const orderSeries = MONTHS.map((_, i) => {
      const mo = orders.filter((o) => {
        const d = new Date(o.createdAt || o.date || o.created_at);
        return !isNaN(d) && d.getMonth() === i;
      });
      return mo.length * Math.max(revenue / Math.max(orders.length, 1), 1);
    });

    const recentOrders = orders.slice(0, 6).map((order, i) => ({
      product:
        order.productTitle ||
        order.title ||
        order.product ||
        products[i % Math.max(products.length, 1)]?.title ||
        "Order Item",
      customer:
        order.name || order.customerName || order.email || "Walk-in Customer",
      id: order.id || order.orderId || `#${1452 + i}`,
      quantity: order.quantity || order.items?.length || 1,
      price: formatMoney(
        order.total || products[i % Math.max(products.length, 1)]?.price || 0,
      ),
      status: order.status || "Pending",
    }));

    const topProducts = products
      .map((p) => ({
        name: p.title,
        price: formatMoney(p.price),
        sales:
          productSales.get(getProductKey(p)) ||
          Number(p.sales || p.sold || p.totalSales || 0),
        category: getTitle(p.category),
      }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 6);

    const salesBreakdown = ORDER_STATUS_GROUPS.map((g) => ({
      ...g,
      value: orders.filter((o) => g.statuses.includes(o.status)).length,
    }));

    return {
      orders,
      products,
      delivered,
      revenue,
      customers,
      recommended,
      featured,
      revenueSeries,
      orderSeries,
      recentOrders,
      topProducts,
      salesBreakdown,
    };
  }, [data]);

  const deliveryRate = dashboard.orders.length
    ? Math.round((dashboard.delivered.length / dashboard.orders.length) * 100)
    : 0;
  const catalogRate = dashboard.products.length
    ? Math.round((dashboard.recommended / dashboard.products.length) * 100)
    : 0;
  const totalProductValue = dashboard.products.reduce(
    (s, p) => s + Number(p.price || 0),
    0,
  );

  const metrics = [
    {
      icon: CircleDollarSign,
      title: "Total Earnings",
      value: formatMoney(dashboard.revenue),
      trend: `${Math.max(deliveryRate, 1)}%`,
      trendUp: true,
      color: "#22C55E",
      fill: "#DCFCE7",
      variant: 0,
    },
    {
      icon: ShoppingBag,
      title: "Total Orders",
      value: formatNumber(dashboard.orders.length),
      trend: `${deliveryRate}%`,
      trendUp: dashboard.orders.length > 0,
      color: "#015DF0",
      fill: "#DBEAFE",
      variant: 1,
    },
    {
      icon: Users,
      title: "Customers",
      value: dashboard.customers ? formatNumber(dashboard.customers) : "N/A",
      trend: dashboard.customers
        ? `${Math.min(dashboard.customers * 10, 100)}%`
        : "0%",
      trendUp: true,
      color: "#8B5CF6",
      fill: "#EDE9FE",
      variant: 2,
    },
    {
      icon: Boxes,
      title: "Catalog Value",
      value: formatMoney(totalProductValue),
      trend: `${catalogRate}%`,
      trendUp: true,
      color: "#F97316",
      fill: "#FFEDD5",
      variant: 0,
    },
  ];

  const catalogBars = [
    ["Products", dashboard.products.length, "#015DF0"],
    ["Featured", dashboard.featured, "#8B5CF6"],
    ["Recommended", dashboard.recommended, "#F97316"],
    ["Delivered", dashboard.delivered.length, "#22C55E"],
  ];
  const catalogMax = Math.max(
    dashboard.products.length,
    dashboard.orders.length,
    1,
  );

  return (
    <div className="db-shell space-y-4 pb-8 sm:space-y-5">
      <style>{`
        .db-shell { animation: dbFade 360ms ease-out both; }
        .db-card  { animation: dbSlide 500ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        @keyframes dbFade  { from { opacity: 0 } to { opacity: 1 } }
        @keyframes dbSlide { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }
      `}</style>

      {/* ── Metric cards: 2 col mobile → 4 col desktop ── */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {metrics.map((m, i) => (
          <MetricCard key={m.title} {...m} delay={60 + i * 60} />
        ))}
      </section>

      {/* ── Revenue: full width on mobile, split on xl ── */}
      <section className="grid gap-4 sm:gap-5 xl:grid-cols-[2fr_1fr]">
        {/* Revenue chart card */}
        <Card delay={160} className="p-4 sm:p-6">
          <CardHeader title="Revenue" action={<PeriodSelect />} />
          <div className="mt-4 flex flex-wrap gap-4 sm:mt-5 sm:gap-6">
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 sm:text-[11px]">
                <span className="h-2 w-2 rounded-full bg-[#015DF0] sm:h-2.5 sm:w-2.5" />{" "}
                Revenue
              </p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-lg font-black text-[#0D1B3E] sm:text-2xl">
                  {formatMoney(dashboard.revenue)}
                </span>
                <span className="flex items-center gap-0.5 text-xs font-black text-emerald-600">
                  <ArrowUpRight size={13} />
                  {Math.max(deliveryRate, 0)}%
                </span>
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 sm:text-[11px]">
                <span className="h-2 w-2 rounded-full bg-[#FEEE00] sm:h-2.5 sm:w-2.5" />{" "}
                Orders
              </p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-lg font-black text-[#0D1B3E] sm:text-2xl">
                  {formatNumber(dashboard.orders.length)}
                </span>
                <span className="flex items-center gap-0.5 text-xs font-black text-emerald-600">
                  <ArrowUpRight size={13} />
                  {dashboard.orders.length ? "0.56%" : "0%"}
                </span>
              </p>
            </div>
          </div>
          <RevenueChart
            revenueSeries={dashboard.revenueSeries}
            orderSeries={dashboard.orderSeries}
          />
        </Card>

        {/* Sales donut */}
        <Card delay={230} className="p-4 sm:p-6">
          <CardHeader title="Sales Split" action={<PeriodSelect />} />
          <div className="mt-3 sm:mt-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 sm:text-[11px]">
              Completed
            </p>
            <p className="mt-0.5 flex items-baseline gap-2">
              <span className="text-xl font-black text-[#0D1B3E] sm:text-2xl">
                {formatNumber(dashboard.delivered.length)}
              </span>
              <span className="flex items-center gap-0.5 text-xs font-black text-emerald-600">
                <ArrowUpRight size={13} />
                {deliveryRate}%
              </span>
            </p>
          </div>
          <SalesDonut
            items={dashboard.salesBreakdown}
            total={dashboard.orders.length}
          />
          <div className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-2 sm:gap-x-4">
            {dashboard.salesBreakdown.map((item) => (
              <span
                key={item.label}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"
              >
                <b
                  className="h-2 w-2 rounded-full sm:h-2.5 sm:w-2.5"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}{" "}
                <span className="font-black text-[#0D1B3E]">
                  {formatNumber(item.value)}
                </span>
              </span>
            ))}
          </div>
        </Card>
      </section>

      {/* ── Top Products + Catalog: stack on mobile, side by side on lg ── */}
      <section className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        {/* Top products */}
        <Card delay={300} className="p-4 sm:p-6">
          <CardHeader title="Top Products" action={<PeriodSelect />} />
          <div className="mt-4 divide-y divide-slate-100 sm:mt-5">
            {dashboard.topProducts.length ? (
              dashboard.topProducts.map((product) => (
                <div
                  key={product.name}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#015DF0] sm:h-10 sm:w-10">
                    <PackageCheck size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black text-[#0D1B3E]">
                      {product.name}
                    </p>
                    <p className="text-xs font-semibold text-slate-400">
                      {product.price}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-black text-[#0D1B3E]">
                      {formatNumber(product.sales)}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-400">
                      sold
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="grid min-h-48 place-items-center text-center sm:min-h-56">
                <div>
                  <Star className="mx-auto h-8 w-8 text-slate-200 sm:h-9 sm:w-9" />
                  <p className="mt-3 text-sm font-bold text-slate-400">
                    No products yet
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Catalog overview */}
        <Card delay={360} className="p-4 sm:p-6">
          <CardHeader
            title="Catalog"
            action={
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-black text-slate-500">
                {dashboard.products.length} total
              </span>
            }
          />
          <CatalogBars bars={catalogBars} maxVal={catalogMax} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            {[
              {
                label: "Delivery rate",
                value: `${deliveryRate}%`,
                color: "#22C55E",
              },
              {
                label: "Recommended",
                value: `${catalogRate}%`,
                color: "#F97316",
              },
            ].map(({ label, value, color }) => (
              <div key={label} className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  {label}
                </p>
                <p
                  className="mt-1 text-xl font-black sm:text-2xl"
                  style={{ color }}
                >
                  {value}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* ── Recent Orders ── */}
      <Card delay={420} className="overflow-hidden p-4 sm:p-6">
        <CardHeader title="Recent Orders" action={<PeriodSelect />} />

        {/* Mobile: card list */}
        <div className="mt-4 grid gap-2.5 sm:hidden">
          {dashboard.recentOrders.length ? (
            dashboard.recentOrders.map((order) => (
              <OrderCard key={`${order.id}-${order.product}`} order={order} />
            ))
          ) : (
            <div className="grid min-h-36 place-items-center text-center">
              <div>
                <TrendingUp className="mx-auto mb-2 h-8 w-8 text-slate-200" />
                <p className="text-sm font-bold text-slate-400">
                  No orders yet
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Desktop: table */}
        <div className="mt-5 hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {[
                  "Product",
                  "Customer",
                  "Order ID",
                  "Qty",
                  "Total",
                  "Status",
                ].map((h) => (
                  <th
                    key={h}
                    className="pb-3 pr-5 text-[10px] font-black uppercase tracking-widest text-slate-400 last:pr-0"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {dashboard.recentOrders.length ? (
                dashboard.recentOrders.map((order) => (
                  <tr
                    key={`${order.id}-${order.product}`}
                    className="group transition hover:bg-slate-50/60"
                  >
                    <td className="py-3.5 pr-5">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#015DF0]">
                          <ShoppingBag size={15} />
                        </div>
                        <span className="max-w-[160px] truncate font-black text-[#0D1B3E]">
                          {order.product}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-5 font-semibold text-slate-600">
                      {order.customer}
                    </td>
                    <td className="py-3.5 pr-5 font-mono text-xs font-bold text-slate-500">
                      {order.id}
                    </td>
                    <td className="py-3.5 pr-5 font-black text-slate-700">
                      ×{order.quantity}
                    </td>
                    <td className="py-3.5 pr-5 font-black text-[#0D1B3E]">
                      {order.price}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-black ${STATUS_TONE[order.status] || "bg-slate-100 text-slate-600"}`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="py-14 text-center">
                    <TrendingUp className="mx-auto mb-3 h-9 w-9 text-slate-200" />
                    <p className="font-bold text-slate-400">No orders yet</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default Dashboard;
