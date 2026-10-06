// Shared building blocks for the admin dashboard and reports: cards, KPI
// tiles and charts, all in the app's own navy/teal palette.

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { NAVY, TEAL, dayLabel, formatBirr, shortNumber } from "./format";
import { t } from "../../i18n";

const GRID = "#e2e8f0";
const AXIS = { fontSize: 12, fill: "#64748b" };

export function Card({ title, subtitle, action, children, className = "" }) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-6 ${className}`}
    >
      {(title || action) && (
        <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-slate-900">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-[0.8125rem] text-slate-500">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

// Shown in place of a chart or list that has nothing to draw yet
export function Empty({ children = t("Nothing to show yet.") }) {
  return (
    <p className="flex min-h-[120px] items-center justify-center rounded-xl bg-slate-50 px-4 text-center text-sm text-slate-400">
      {children}
    </p>
  );
}

// Up or down against the period before; nothing when there is no comparison
function Delta({ value, label }) {
  if (value === null || value === undefined) {
    return <span className="text-xs text-slate-400">{label ? t("No {label} to compare", { label }) : ""}</span>;
  }

  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;

  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold">
      <span
        className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 ${
          up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
        }`}
      >
        <Icon size={13} />
        {Math.abs(value)}%
      </span>
      {label && <span className="font-normal text-slate-400">{t("vs")} {label}</span>}
    </span>
  );
}

// The last few values as a tiny line; purely a hint of the trend
function Sparkline({ values }) {
  if (!values || values.length < 2) return null;

  const max = Math.max(1, ...values);
  const step = 100 / (values.length - 1);
  const points = values
    .map((v, i) => `${(i * step).toFixed(1)},${(28 - (v / max) * 24).toFixed(1)}`)
    .join(" ");

  return (
    <svg
      viewBox="0 0 100 30"
      preserveAspectRatio="none"
      className="h-8 w-24 shrink-0"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke={NAVY}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function KpiCard({ icon, label, value, change, changeLabel, hint, spark }) {
  const Icon = icon;

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[rgba(29,71,113,0.08)] text-[#1D4771]">
          <Icon size={18} />
        </span>
        <span className="truncate text-[0.8125rem] font-semibold text-slate-500">{label}</span>
      </div>

      <div className="flex items-end justify-between gap-3">
        <p className="truncate font-['Plus_Jakarta_Sans',sans-serif] text-[1.625rem] font-extrabold leading-tight text-slate-900 tabular-nums">
          {value}
        </p>
        <Sparkline values={spark} />
      </div>

      <div className="mt-2 min-h-[20px]">
        {hint ? (
          <span className="text-xs text-slate-400">{hint}</span>
        ) : (
          <Delta value={change} label={changeLabel} />
        )}
      </div>
    </div>
  );
}

function ChartTooltip({ active, payload, label, format }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-[0_8px_24px_rgba(15,23,42,0.12)]">
      <p className="mb-0.5 font-semibold text-slate-500">{label}</p>
      <p className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-slate-900">
        {format(payload[0].value)}
      </p>
    </div>
  );
}

const hasValues = (data, key) => data.some((row) => row[key] > 0);

// Money received per day (or month) as one filled line
export function RevenueChart({ data, height = 280 }) {
  if (!hasValues(data, "revenue")) return <Empty>{t("No payments in this period yet.")}</Empty>;

  const rows = data.map((row) => ({ ...row, label: dayLabel(row.day) }));

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis
            dataKey="label"
            tick={AXIS}
            tickLine={false}
            axisLine={{ stroke: GRID }}
            minTickGap={28}
          />
          <YAxis
            tick={AXIS}
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={shortNumber}
            allowDecimals={false}
          />
          <Tooltip
            content={<ChartTooltip format={formatBirr} />}
            cursor={{ stroke: "#94a3b8", strokeDasharray: "3 3" }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke={NAVY}
            strokeWidth={2}
            fill={NAVY}
            fillOpacity={0.08}
            activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// Orders created per day (or month) as thin bars
export function OrdersChart({ data, height = 200 }) {
  if (!hasValues(data, "orders")) return <Empty>{t("No orders in this period yet.")}</Empty>;

  const rows = data.map((row) => ({ ...row, label: dayLabel(row.day) }));

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis
            dataKey="label"
            tick={AXIS}
            tickLine={false}
            axisLine={{ stroke: GRID }}
            minTickGap={28}
          />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} width={44} allowDecimals={false} />
          <Tooltip
            content={
              <ChartTooltip format={(v) => `${v} ${v === 1 ? "order" : "orders"}`} />
            }
            cursor={{ fill: "rgba(148,163,184,0.12)" }}
          />
          <Bar
            dataKey="orders"
            fill={TEAL}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Labelled horizontal bars: the clearest way to compare a handful of names.
// rows: [{ label, value, note? }]
export function BarList({ rows, format = formatBirr, color = NAVY, empty }) {
  if (rows.length === 0 || rows.every((row) => row.value === 0)) {
    return <Empty>{empty}</Empty>;
  }

  const max = Math.max(...rows.map((row) => row.value));

  return (
    <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
      {rows.map((row) => (
        <li key={row.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-medium text-slate-700">{t(row.label)}</span>
            <span className="shrink-0 tabular-nums">
              <span className="font-semibold text-slate-900">{format(row.value)}</span>
              {row.note && <span className="ml-2 text-xs text-slate-400">{row.note}</span>}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full"
              style={{ width: `${(row.value / max) * 100}%`, background: color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

// Parts of a whole with the total in the middle and every part named beside it.
// rows: [{ label, value, color }]
export function Donut({ rows, totalLabel, format = (v) => v.toLocaleString(), empty }) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);

  if (total === 0) return <Empty>{empty}</Empty>;

  const slices = rows.filter((row) => row.value > 0);

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative mx-auto h-[180px] w-[180px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<ChartTooltip format={format} />} />
            <Pie
              data={slices}
              dataKey="value"
              nameKey="label"
              innerRadius={58}
              outerRadius={84}
              paddingAngle={slices.length > 1 ? 2 : 0}
              stroke="#fff"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {slices.map((row) => (
                <Cell key={row.label} fill={row.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-extrabold text-slate-900 tabular-nums">
            {format(total)}
          </span>
          <span className="text-xs text-slate-500">{totalLabel}</span>
        </div>
      </div>

      <ul className="m-0 flex min-w-[150px] flex-1 list-none flex-col gap-2.5 p-0">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-slate-700">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                style={{ background: row.color }}
              />
              <span className="truncate">{t(row.label)}</span>
            </span>
            <span className="shrink-0 tabular-nums">
              <span className="font-semibold text-slate-900">{format(row.value)}</span>
              <span className="ml-2 text-xs text-slate-400">
                {Math.round((row.value / total) * 100)}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Small button group for picking a range or preset
export function Segmented({ options, value, onChange, label }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`cursor-pointer rounded-[9px] border-none px-3.5 py-1.5 text-[0.8125rem] font-semibold transition-colors ${
            value === option.value
              ? "bg-white text-[#1D4771] shadow-[0_1px_3px_rgba(15,23,42,0.1)]"
              : "bg-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
