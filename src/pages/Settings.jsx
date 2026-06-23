import { Save } from "lucide-react";
import ActionButton from "../components/ui/ActionButton";
import PageHeader from "../components/ui/PageHeader";
import Panel from "../components/ui/Panel";

function Settings() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Store defaults and admin preferences."
      />

      <Panel>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="grid gap-2 text-sm font-black text-slate-700">
            Store Name
            <input
              defaultValue="Nexota"
              className="h-12 rounded-xl border border-slate-200 px-4 outline-[#015DF0]"
            />
          </label>

          <label className="grid gap-2 text-sm font-black text-slate-700">
            Currency
            <input
              defaultValue="QAR"
              className="h-12 rounded-xl border border-slate-200 px-4 outline-[#015DF0]"
            />
          </label>

          <label className="grid gap-2 text-sm font-black text-slate-700">
            VAT %
            <input
              defaultValue="5"
              className="h-12 rounded-xl border border-slate-200 px-4 outline-[#015DF0]"
            />
          </label>

          <label className="grid gap-2 text-sm font-black text-slate-700">
            Shipping Fee
            <input
              defaultValue="0"
              className="h-12 rounded-xl border border-slate-200 px-4 outline-[#015DF0]"
            />
          </label>
        </div>

        <div className="mt-5">
          <ActionButton icon={Save}>Save Settings</ActionButton>
        </div>
      </Panel>
    </div>
  );
}

export default Settings;
