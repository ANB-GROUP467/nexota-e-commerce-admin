import { useMemo } from "react";
import {
  BarChart3,
  CircleDollarSign,
  PackageCheck,
  ShoppingBag,
} from "lucide-react";

import DataTable from "../components/ui/DataTable";
import PageHeader from "../components/ui/PageHeader";
import Panel from "../components/ui/Panel";
import StatCard from "../components/ui/StatCard";

import { formatMoney, formatNumber } from "../utils/format";
import { getTitle, normalizeOrder } from "../utils/normalize";

function Analytics({ data }) {
  const analytics = useMemo(() => {
    const orders = data.orders.map(normalizeOrder);

    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const deliveredRevenue = orders
      .filter((order) => order.status === "Delivered")
      .reduce((sum, order) => sum + order.total, 0);

    const averageOrderValue =
      orders.length > 0 ? totalRevenue / orders.length : 0;

    const categoryMap = new Map();

    data.products.forEach((product) => {
      const category = getTitle(product.category);
      const current = categoryMap.get(category) || {
        category,
        products: 0,
        stock: 0,
        value: 0,
      };

      current.products += 1;
      current.stock += Number(product.stock || 0);
      current.value += Number(product.price || 0);

      categoryMap.set(category, current);
    });

    return {
      orders,
      totalRevenue,
      deliveredRevenue,
      averageOrderValue,
      categoryRows: [...categoryMap.values()],
    };
  }, [data]);

  const orderStatusRows = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ].map((status) => {
    const count = analytics.orders.filter(
      (order) => order.status === status,
    ).length;
    const percent =
      analytics.orders.length > 0
        ? Math.round((count / analytics.orders.length) * 100)
        : 0;

    return {
      status,
      count,
      percent,
    };
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Analytics"
        subtitle="Track revenue, order health, catalog value and category performance."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatMoney(analytics.totalRevenue)}
          icon={CircleDollarSign}
          tone="navy"
        />

        <StatCard
          title="Delivered Revenue"
          value={formatMoney(analytics.deliveredRevenue)}
          icon={PackageCheck}
          tone="green"
        />

        <StatCard
          title="Average Order"
          value={formatMoney(analytics.averageOrderValue)}
          icon={ShoppingBag}
          tone="blue"
        />

        <StatCard
          title="Total Orders"
          value={formatNumber(analytics.orders.length)}
          icon={BarChart3}
          tone="yellow"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Panel>
          <h2 className="text-lg font-black text-[#0D1B3E]">
            Order Status Breakdown
          </h2>

          <div className="mt-5 grid gap-4">
            {orderStatusRows.map((row) => (
              <div key={row.status} className="space-y-2">
                <div className="flex items-center justify-between text-sm font-black">
                  <span className="text-slate-700">{row.status}</span>
                  <span className="text-slate-500">
                    {row.count} orders · {row.percent}%
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#015DF0] to-sky-400"
                    style={{
                      width: `${row.percent}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <h2 className="mb-4 text-lg font-black text-[#0D1B3E]">
            Category Performance
          </h2>

          <DataTable
            columns={[
              { key: "category", label: "Category" },
              { key: "products", label: "Products" },
              { key: "stock", label: "Stock" },
              {
                key: "value",
                label: "Catalog Value",
                render: (row) => formatMoney(row.value),
              },
            ]}
            rows={analytics.categoryRows}
            emptyTitle="No category analytics"
            emptySubtitle="Category analytics will appear when products are available."
          />
        </Panel>
      </div>
    </div>
  );
}

export default Analytics;
