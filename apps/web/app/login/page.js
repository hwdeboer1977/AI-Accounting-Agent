"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, setToken } from "../../lib/api";
import { BrandMark } from "../../components/Brand";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("demo@accounting.dev");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { token } = await login(email, password);
      setToken(token);
      router.replace("/inbox");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-grid grid place-items-center px-4 overflow-hidden">
      {/* glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 glow-violet" />

      <div className="relative w-full max-w-sm">
        <div className="mb-7 flex flex-col items-center text-center">
          <BrandMark size={52} />
          <h1 className="font-display mt-4 text-2xl text-fg">Facturis</h1>
          <p className="mt-1 text-sm text-fg-muted">Private AI bookkeeping — sign in</p>
        </div>

        <form
          onSubmit={submit}
          className="rounded-2xl border border-hair bg-ink-1 p-6 shadow-card space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-muted">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-hair2 bg-ink px-3 py-2.5 text-sm text-fg outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-fg-muted">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-hair2 bg-ink px-3 py-2.5 text-sm text-fg outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25"
            />
          </div>
          {error && <p className="text-sm text-bad">{error}</p>}
          <button
            disabled={busy}
            className="w-full rounded-xl bg-gradient-to-br from-brand to-[#5b49d6] py-2.5 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <p className="text-center text-xs text-fg-faint">Demo account is pre-filled.</p>
        </form>
      </div>
    </div>
  );
}
