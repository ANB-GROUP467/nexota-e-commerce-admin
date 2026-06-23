import { useMemo } from "react";
import DataTable from "../components/ui/DataTable";
import PageHeader from "../components/ui/PageHeader";
import Panel from "../components/ui/Panel";

function Customers({ orders = [] }) {
  const customers = useMemo(() => {
    const map = new Map();

    orders.forEach((order) => {
      const user = order.user;
      if (!user?._id) return;
      map.set(user._id, {
        id: user._id,
        name: user.name || "Customer",
        email: user.email || "-",
        role: user.role || "customer",
      });
    });

    return [...map.values()];
  }, [orders]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customers"
        subtitle="Customer list is generated from order records."
      />
      <Panel>
        <DataTable
          columns={[
            { key: "name", label: "Name" },
            { key: "email", label: "Email" },
            { key: "role", label: "Role" },
          ]}
          rows={customers}
          emptyTitle="No customers found"
          emptySubtitle="Add a backend users endpoint later for a complete customer list."
        />
      </Panel>
    </div>
  );
}

export default Customers;
