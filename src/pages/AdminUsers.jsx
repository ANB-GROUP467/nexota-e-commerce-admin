import { useState } from "react";
import { Plus, ShieldCheck, Trash2 } from "lucide-react";

import ActionButton from "../components/ui/ActionButton";
import DataTable from "../components/ui/DataTable";
import PageHeader from "../components/ui/PageHeader";
import Panel from "../components/ui/Panel";
import StatusBadge from "../components/ui/StatusBadge";

const defaultAdmins = [
  {
    id: "demo-admin",
    name: "Nexota Admin",
    email: "admin@nexota.local",
    role: "admin",
    status: "active",
  },
];

function AdminUsers() {
  const [admins, setAdmins] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("nexota_admin_users") || "null") ||
        defaultAdmins
      );
    } catch {
      return defaultAdmins;
    }
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "admin",
  });

  const saveAdmins = (nextAdmins) => {
    setAdmins(nextAdmins);
    localStorage.setItem("nexota_admin_users", JSON.stringify(nextAdmins));
  };

  const submit = (event) => {
    event.preventDefault();

    const nextAdmin = {
      id: crypto.randomUUID(),
      ...form,
      status: "active",
    };

    saveAdmins([nextAdmin, ...admins]);

    setForm({
      name: "",
      email: "",
      role: "admin",
    });
  };

  const remove = (adminId) => {
    saveAdmins(admins.filter((admin) => admin.id !== adminId));
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
      <Panel>
        <PageHeader
          title="Admin Users"
          subtitle="Temporary local admin manager until backend admin roles are added."
        />

        <form onSubmit={submit} className="grid gap-3">
          <input
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Admin name"
            className="h-12 rounded-xl border border-slate-200 px-4 font-bold outline-[#015DF0]"
            required
          />

          <input
            type="email"
            value={form.email}
            onChange={(event) =>
              setForm({ ...form, email: event.target.value })
            }
            placeholder="Email"
            className="h-12 rounded-xl border border-slate-200 px-4 font-bold outline-[#015DF0]"
            required
          />

          <select
            value={form.role}
            onChange={(event) => setForm({ ...form, role: event.target.value })}
            className="h-12 rounded-xl border border-slate-200 px-4 font-bold outline-[#015DF0]"
          >
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="editor">Editor</option>
          </select>

          <ActionButton type="submit" icon={Plus}>
            Add Admin
          </ActionButton>
        </form>
      </Panel>

      <Panel>
        <PageHeader title="Admins" subtitle={`${admins.length} users`} />

        <DataTable
          columns={[
            {
              key: "name",
              label: "Name",
              render: (row) => (
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#0D1B3E] text-[#FEEE00]">
                    <ShieldCheck size={18} />
                  </div>

                  <span className="font-black text-slate-900">{row.name}</span>
                </div>
              ),
            },
            { key: "email", label: "Email" },
            { key: "role", label: "Role" },
            {
              key: "status",
              label: "Status",
              render: (row) => <StatusBadge status={row.status} />,
            },
            {
              key: "actions",
              label: "Actions",
              render: (row) =>
                row.id === "demo-admin" ? (
                  <span className="text-xs font-black text-slate-400">
                    Default
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => remove(row.id)}
                    className="text-red-600"
                  >
                    <Trash2 size={17} />
                  </button>
                ),
            },
          ]}
          rows={admins}
          emptyTitle="No admins found"
        />
      </Panel>
    </div>
  );
}

export default AdminUsers;
