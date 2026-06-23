import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { BRAND } from "../constants/brand";
import ActionButton from "../components/ui/ActionButton";

function Login({ onLogin, loading }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await onLogin(form);
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed");
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-[#0D1B3E] px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
      >
        <div className="text-center">
          <img
            src={BRAND.logo}
            alt="Nexota"
            className="mx-auto h-20 w-20 object-contain"
          />
          <h1 className="mt-4 text-2xl font-black text-[#0D1B3E]">
            Admin Login
          </h1>
          <p className="mt-2 text-sm font-semibold text-slate-500">
            Manage products, orders, brands and store settings.
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6 grid gap-3">
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="h-12 rounded-xl border border-slate-200 px-4 font-bold outline-[#015DF0]"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="h-12 rounded-xl border border-slate-200 px-4 font-bold outline-[#015DF0]"
            required
          />
          <ActionButton
            type="submit"
            icon={LockKeyhole}
            disabled={loading}
            className="w-full"
          >
            {loading ? "Logging in..." : "Login"}
          </ActionButton>
        </div>
      </form>
    </main>
  );
}

export default Login;
