import { useEffect, useState } from "react";
import { DollarSign, Download, Package, TrendingUp, Wallet } from "lucide-react";
import {
  BarList,
  Card,
  Empty,
  KpiCard,
  OrdersChart,
  RevenueChart,
  Segmented,
} from "../../../components/Charts";
import { formatBirr } from "../../../components/Charts/format";
import { useAuth } from "../../../auth/authContext";
import { downloadReportExcel, getFinancialReport } from "../../../data/api";
import { dayFromToday } from "../../../utils/orderHelpers";
import "./index.css";
import { t } from "../../../i18n";

// Shown until the real numbers arrive
const EMPTY_REPORT = {
  days: 0,
  revenue: 0,
  orders: 0,
  avgOrderValue: 0,
  cashWithdrawn: 0,
  changes: { revenue: null, orders: null, avgOrderValue: null, cashWithdrawn: null },
  bucket: "day",
  series: [],
  byService: [],
  byItem: [],
  paymentMethods: [],
  topCustomers: [],
};

const PRESETS = [
  { value: "this-month", label: t("This month") },
  { value: "last-month", label: t("Last month") },
  { value: "this-year", label: t("This year") },
  { value: "custom", label: t("Custom") },
];

const pad = (n) => String(n).padStart(2, "0");

// The first and last day ("YYYY-MM-DD") each preset covers, up to today
function presetRange(preset) {
  const today = dayFromToday(0);
  const [year, month] = today.split("-").map(Number);

  if (preset === "last-month") {
    const y = month === 1 ? year - 1 : year;
    const m = month === 1 ? 12 : month - 1;
    const lastDay = new Date(y, m, 0).getDate();

    return { from: `${y}-${pad(m)}-01`, to: `${y}-${pad(m)}-${pad(lastDay)}` };
  }

  if (preset === "this-year") return { from: `${year}-01-01`, to: today };

  return { from: `${year}-${pad(month)}-01`, to: today };
}

export function FinancialReports() {
  const { token } = useAuth();

  const [preset, setPreset] = useState("this-month");
  const [range, setRange] = useState(() => presetRange("this-month"));

  // The whole report for the chosen dates, worked out by the server
  const [data, setData] = useState(EMPTY_REPORT);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  const validRange = range.from && range.to && range.from <= range.to;

  useEffect(() => {
    if (!validRange) return;

    getFinancialReport(token, range.from, range.to)
      .then((report) => {
        setData(report);
        setError("");
      })
      .catch((err) => setError(t(err.message)));
  }, [token, range.from, range.to, validRange]);

  const choosePreset = (value) => {
    setPreset(value);
    if (value !== "custom") setRange(presetRange(value));
  };

  const handleExport = async () => {
    setExporting(true);
    setError("");

    try {
      await downloadReportExcel(token, range.from, range.to);
    } catch (err) {
      setError(t(err.message));
    } finally {
      setExporting(false);
    }
  };

  const previous = t(data.days === 1 ? "previous {n} day" : "previous {n} days", { n: data.days });
  const perBucket = data.bucket === "month" ? t("per month") : t("per day");

  return (
    <div className="flex flex-col gap-5 font-['Inter',sans-serif] sm:gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="financial-reports-title">{t("Financial Reports")}</h1>
          <p className="mt-1 text-[0.9375rem] text-slate-500">
            {t("Money received, sales and cash taken out, for any dates you choose")}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={exporting || !validRange}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-5 py-3 text-[0.9375rem] font-semibold text-white shadow-[0_4px_12px_rgba(29,71,113,0.25)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Download size={17} />
          {exporting ? t("Preparing…") : t("Export to Excel")}
        </button>
      </header>

      {/* Which dates the page and the export cover */}
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label={t("Period")} options={PRESETS} value={preset} onChange={choosePreset} />

        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <label htmlFor="report-from">{t("From")}</label>
          <input
            id="report-from"
            type="date"
            className="financial-reports-date"
            value={range.from}
            max={range.to}
            onChange={(e) => {
              setPreset("custom");
              setRange({ ...range, from: e.target.value });
            }}
          />
          <label htmlFor="report-to">{t("to")}</label>
          <input
            id="report-to"
            type="date"
            className="financial-reports-date"
            value={range.to}
            min={range.from}
            onChange={(e) => {
              setPreset("custom");
              setRange({ ...range, to: e.target.value });
            }}
          />
        </div>
      </div>

      {error && (
        <p className="financial-reports-error" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={DollarSign}
          label={t("Revenue received")}
          value={formatBirr(data.revenue)}
          change={data.changes.revenue}
          changeLabel={previous}
        />
        <KpiCard
          icon={Package}
          label={t("Orders")}
          value={data.orders.toLocaleString()}
          change={data.changes.orders}
          changeLabel={previous}
        />
        <KpiCard
          icon={TrendingUp}
          label={t("Average order value")}
          value={formatBirr(data.avgOrderValue)}
          change={data.changes.avgOrderValue}
          changeLabel={previous}
        />
        <KpiCard
          icon={Wallet}
          label={t("Cash taken out")}
          value={formatBirr(data.cashWithdrawn)}
          hint={t("Withdrawn from the drawer by the owner")}
        />
      </div>

      <Card title={t("Revenue")} subtitle={`${t("Payments received")} ${perBucket}`}>
        <RevenueChart data={data.series} />
      </Card>

      <Card title={t("Orders")} subtitle={t("Orders created {per}, canceled ones left out", { per: perBucket })}>
        <OrdersChart data={data.series} />
      </Card>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 xl:grid-cols-3">
        <Card title={t("Sales by service")}>
          <BarList
            rows={data.byService.map((row) => ({
              label: row.service,
              value: row.revenue,
              note: `${row.percent}%`,
            }))}
            empty={t("No sales in this period.")}
          />
        </Card>

        <Card title={t("Sales by item")}>
          <BarList
            rows={data.byItem.map((row) => ({
              label: row.item,
              value: row.revenue,
              note: `${row.quantity} pcs`,
            }))}
            color="#2f93a1"
            empty={t("No sales in this period.")}
          />
        </Card>

        <Card title={t("Payment methods")} subtitle={t("How the money came in")}>
          <BarList
            rows={data.paymentMethods.map((row) => ({
              label: row.method,
              value: row.amount,
              note: `${row.percent}%`,
            }))}
            empty={t("No payments in this period.")}
          />
        </Card>
      </div>

      <Card title={t("Top customers")} subtitle={t("By what they paid in this period")}>
        {data.topCustomers.length === 0 ? (
          <Empty>{t("No customers ordered in this period.")}</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-3 font-semibold">{t("Customer")}</th>
                  <th className="pb-3 pr-3 text-right font-semibold">{t("Orders")}</th>
                  <th className="pb-3 pr-3 text-right font-semibold">{t("Paid")}</th>
                  <th className="pb-3 text-right font-semibold">{t("Last order")}</th>
                </tr>
              </thead>
              <tbody>
                {data.topCustomers.map((customer) => (
                  <tr key={customer.name} className="border-t border-slate-100">
                    <td className="py-3 pr-3 font-semibold text-slate-800">{customer.name}</td>
                    <td className="py-3 pr-3 text-right text-slate-600 tabular-nums">
                      {customer.orders}
                    </td>
                    <td className="py-3 pr-3 text-right font-semibold text-slate-900 tabular-nums">
                      {formatBirr(customer.spent)}
                    </td>
                    <td className="py-3 text-right text-slate-500">{customer.lastVisit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
