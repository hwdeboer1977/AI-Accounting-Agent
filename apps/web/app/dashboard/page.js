"use client";
import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  LabelList,
} from "recharts";
import AppShell from "../../components/AppShell";
import { dashboardSummary, dashboardMonths } from "../../lib/api";
import { euro } from "../../lib/format";

// Single accent hue for magnitude bars (matches the Facturis brand).
const ACCENT = "#7C6BFF";
const ACCENT_SOFT = "#D8D2FF"; // zero-value bars stay visible on the light ground

export default function DashboardPage() {
  return (
    <AppShell>
      <Dashboard />
    </AppShell>
  );
}

function Dashboard() {
  const [months, setMonths] = useState([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    dashboardMonths()
      .then((m) => {
        setMonths(m);
        if (m.length && !m.includes(month)) setMonth(m[0]);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    dashboardSummary(month).then(setData).catch((e) => setError(e.message));
  }, [month]);

  const vatData = useMemo(() => {
    if (!data) return [];
    return ["21%", "9%", "0%", "other"]
      .filter((k) => k in data.vat_breakdown)
      .map((k) => ({ name: k === "other" ? "Other" : k, value: data.vat_breakdown[k] }));
  }, [data]);

  const catData = useMemo(() => {
    if (!data) return [];
    return Object.entries(data.categories)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [data]);

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <header className="mb-6 flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1 className="font-display mt-1.5 text-3xl text-fg">Monthly overview</h1>
          <p className="mt-1 text-sm text-fg-muted">Booked invoices · BTW & categories</p>
        </div>
        <select
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="rounded-xl border border-hair2 bg-ink-1 px-3 py-2 text-sm text-fg outline-none focus:border-brand"
        >
          {(months.length ? months : [month]).map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </header>

      {error && <p className="mb-4 text-sm text-bad">{error}</p>}
      {!data ? (
        <p className="text-fg-faint">Loading…</p>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatTile label="Invoices" value={data.count} />
            <StatTile label="Excl. VAT" value={euro(data.total_excl_vat)} />
            <StatTile label="VAT (BTW)" value={euro(data.total_vat)} />
            <StatTile label="Incl. VAT" value={euro(data.total_incl_vat)} accent />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="BTW breakdown" subtitle="VAT collected per rate">
              {data.count === 0 ? <Empty /> : <BarBlock data={vatData} highlightZeroSoft />}
            </ChartCard>
            <ChartCard title="Cost categories" subtitle="Amount excl. VAT per category">
              {catData.length === 0 ? <Empty /> : <BarBlock data={catData} />}
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}

function StatTile({ label, value, accent }) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        accent ? "border-brand/30 bg-brand/10" : "border-hair bg-ink-1"
      }`}
    >
      <div className="text-xs font-medium uppercase tracking-wide text-fg-faint">{label}</div>
      <div className={`mt-1 text-2xl font-semibold tabular-nums ${accent ? "text-brand-2" : "text-fg"}`}>
        {value}
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="rounded-2xl border border-hair bg-ink-1 p-5">
      <div className="mb-4">
        <h2 className="font-display text-lg text-fg">{title}</h2>
        <p className="text-xs text-fg-faint">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

// Horizontal single-hue magnitude bars: identity from the axis, value direct-labeled.
function BarBlock({ data, highlightZeroSoft }) {
  const height = Math.max(120, data.length * 46);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 60, top: 4, bottom: 4 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="name"
          width={96}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#5A6178", fontSize: 13 }}
        />
        <Tooltip
          cursor={{ fill: "rgba(124,107,255,0.08)" }}
          formatter={(v) => [euro(v), "Amount"]}
          contentStyle={{
            borderRadius: 12,
            border: "1px solid rgba(18,22,45,0.14)",
            background: "#FFFFFF",
            color: "#1A1D29",
            fontSize: 13,
            boxShadow: "0 12px 30px -14px rgba(20,24,50,0.25)",
          }}
          labelStyle={{ color: "#5A6178" }}
          itemStyle={{ color: "#1A1D29" }}
        />
        <Bar dataKey="value" radius={[4, 4, 4, 4]} barSize={18} isAnimationActive={false}>
          {data.map((d, i) => (
            <Cell key={i} fill={highlightZeroSoft && d.value === 0 ? ACCENT_SOFT : ACCENT} />
          ))}
          <LabelList
            dataKey="value"
            position="right"
            formatter={(v) => euro(v)}
            style={{ fill: "#5A6178", fontSize: 12 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function Empty() {
  return (
    <div className="grid h-32 place-items-center text-sm text-fg-faint">
      No booked invoices this month.
    </div>
  );
}
