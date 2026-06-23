import { useMemo } from "react";
import { RotateCcw, Trash2, XCircle } from "lucide-react";

import ActionButton from "../components/ui/ActionButton";
import DataTable from "../components/ui/DataTable";
import PageHeader from "../components/ui/PageHeader";
import Panel from "../components/ui/Panel";
import StatusBadge from "../components/ui/StatusBadge";

import useAsyncAction from "../hooks/useAsyncActions";
import useOrdersAdmin from "../hooks/useOrdersAdmin";

import { formatDate, formatMoney } from "../utils/format";
import { normalizeOrder } from "../utils/normalize";

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function Orders({ orders = [], refresh }) {
  const action = useAsyncAction();
  const ordersAdmin = useOrdersAdmin({ refresh });

  const normalizedOrders = useMemo(() => {
    return orders.map(normalizeOrder);
  }, [orders]);

  const updateStatus = async (orderId, status) => {
    await action.run(() => ordersAdmin.updateOrderStatus(orderId, status));
  };

  const cancelOrder = async (order) => {
    if (order.status === "Cancelled") return;

    const confirmed = window.confirm(`Cancel order #${order.id.slice(-6)}?`);

    if (!confirmed) return;

    await action.run(
      () => ordersAdmin.cancelOrder(order.id),
      "Order cancelled successfully",
    );
  };

  const deleteOrder = async (order) => {
    const confirmed = window.confirm(`Delete order #${order.id.slice(-6)}?`);

    if (!confirmed) return;

    await action.run(
      () => ordersAdmin.deleteOrder(order.id),
      "Order deleted successfully",
    );
  };

  const columns = [
    {
      key: "order",
      label: "Order",
      render: (order) => (
        <div>
          <p className="font-black text-[#0D1B3E]">
            #{order.id.slice(-8).toUpperCase()}
          </p>

          <p className="text-xs font-bold text-slate-400">
            {formatDate(order.date)}
          </p>
        </div>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      render: (order) => (
        <div className="min-w-0">
          <p className="truncate font-black text-slate-800">{order.customer}</p>

          <p className="truncate text-xs font-bold text-slate-400">
            {order.email}
          </p>
        </div>
      ),
    },
    {
      key: "items",
      label: "Items",
      render: (order) => (
        <span className="font-black text-slate-700">{order.items.length}</span>
      ),
    },
    {
      key: "payment",
      label: "Payment",
      render: (order) => (
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">
          {order.payment}
        </span>
      ),
    },
    {
      key: "total",
      label: "Total",
      render: (order) => (
        <span className="font-black text-[#0D1B3E]">
          {formatMoney(order.total)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (order) => <StatusBadge status={order.status} />,
    },
    {
      key: "update",
      label: "Update",
      render: (order) => (
        <select
          value={order.status}
          onChange={(event) => updateStatus(order.id, event.target.value)}
          disabled={action.loading}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold outline-[#015DF0]"
        >
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (order) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => cancelOrder(order)}
            disabled={order.status === "Cancelled" || action.loading}
            className="grid h-9 w-9 place-items-center rounded-xl border border-amber-100 text-amber-600 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Cancel order"
          >
            <XCircle size={16} />
          </button>

          <button
            type="button"
            onClick={() => deleteOrder(order)}
            disabled={action.loading}
            className="grid h-9 w-9 place-items-center rounded-xl border border-red-100 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Delete order"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Orders"
        subtitle="Update, cancel and delete customer orders from one place."
        action={
          <ActionButton
            tone="white"
            icon={RotateCcw}
            onClick={refresh}
            disabled={action.loading}
          >
            Refresh
          </ActionButton>
        }
      />

      {action.error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          {action.error}
        </div>
      )}

      {action.message && (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
          {action.message}
        </div>
      )}

      <Panel>
        <DataTable
          columns={columns}
          rows={normalizedOrders}
          emptyTitle="No orders found"
          emptySubtitle="Orders will appear here when customers place purchases."
        />
      </Panel>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ORDER_STATUSES.map((status) => {
          const count = normalizedOrders.filter(
            (order) => order.status === status,
          ).length;

          return (
            <Panel key={status} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <StatusBadge status={status} />

                <span className="text-2xl font-black text-[#0D1B3E]">
                  {count}
                </span>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

export default Orders;
