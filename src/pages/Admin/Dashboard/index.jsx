import { useEffect, useState } from "react";
import { Link } from "react-router";
import { AlertCircle, DollarSign, Package, Wallet } from "lucide-react";
import {
  BarList,
  Card,
  Donut,
  Empty,
  KpiCard,
  RevenueChart,
  Segmented,
} from "../../../components/Charts";
import { formatBirr } from "../../../components/Charts/format";
import { StatusPill } from "../../../components/StatusPill";
import { useAuth } from "../../../auth/authContext";
import { useAppData } from "../../../data/appDataContext";
import { getDashboardReport } from "../../../data/api";
import { amountOwed } from "../../../utils/orderHelpers";
import "./index.css";
import { t } from "../../../i18n";

// Shown until the real numbers arrive
const EMPTY_REPORT = {
  today: {
    revenue: 0,
    orders: 0,
    revenueChange: null,
    ordersChange: null,
    unpaidBalance: 0,
    cashInDrawer: 0,
    pendingPickups: 0,
  },
  daily: [],
  orderStatus: [],
  paymentMethods: [],
  topItems: [],
};

// The same meaning these colours have on the order status pills
const STATUS_LOOK = {
  new: { label: t("New"), color: "#7c3aed" },
  washing: { label: t("Washing"), color: "#d97706" },
  ready: { label: t("Ready"), color: "#059669" },
  delivered: { label: t("Delivered"), color: "#64748b" },
  canceled: { label: t("Canceled"), color: "#dc2626" },
};

const RANGES = [
  { value: 7, label: t("7 days") },
  { value: 30, label: t("30 days") },
  { value: 90, label: t("90 days") },
];

export function AdminDashboard() {
  const { token } = useAuth();
  const { orders } = useAppData();

  // Everything except the recent orders, worked out by the server
  const [report, setReport] = useState(EMPTY_REPORT);
  const [error, setError] = useState("");
  const [range, setRange] = useState(30);

  useEffect(() => {
    getDashboardReport(token)
      .then(setReport)
      .catch((err) => setError(t(err.message)));
  }, [token]);

  const { today } = report;
  const lastWeek = report.daily.slice(-7);
  const recentOrders = orders.slice(0, 6);

  const dateLine = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex flex-col gap-5 font-['Inter',sans-serif] sm:gap-6">
      <header>
        <h1 className="admin-dashboard-title">{t("Dashboard")}</h1>
        <p className="mt-1 text-[0.9375rem] text-slate-500">{dateLine}</p>
      </header>

      {error && (
        <p className="admin-dashboard-error" role="alert">
          {error}
        </p>
      )}

      {/* Today at a glance */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={DollarSign}
          label={t("Revenue today")}
          value={formatBirr(today.revenue)}
          change={today.revenueChange}
          changeLabel="yesterday"
          spark={lastWeek.map((d) => d.revenue)}
        />
        <KpiCard
          icon={Package}
          label={t("Orders today")}
          value={today.orders.toLocaleString()}
          change={today.ordersChange}
          changeLabel="yesterday"
          spark={lastWeek.map((d) => d.orders)}
        />
        <KpiCard
          icon={AlertCircle}
          label={t("Unpaid balance")}
          value={formatBirr(today.unpaidBalance)}
          hint={t("Owed by customers on open orders")}
        />
        <KpiCard
          icon={Wallet}
          label={t("Cash in drawer")}
          value={formatBirr(today.cashInDrawer)}
          hint={t(today.pendingPickups === 1 ? "{n} order ready for pickup" : "{n} orders ready for pickup", { n: today.pendingPickups })}
        />
      </div>

      {/* Revenue over time */}
      <Card
        title={t("Revenue")}
        subtitle={t("Payments received per day")}
        action={
          <Segmented
            label={t("Revenue range")}
            options={RANGES}
            value={range}
            onChange={setRange}
          />
        }
      >
        <RevenueChart data={report.daily.slice(-range)} />
      </Card>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 xl:grid-cols-2">
        <Card title={t("Orders by status")} subtitle={t("Every order in the system")}>
          <Donut
            rows={report.orderStatus.map((row) => ({
              label: STATUS_LOOK[row.status]?.label ?? row.status,
              color: STATUS_LOOK[row.status]?.color ?? "#64748b",
              value: row.count,
            }))}
            totalLabel="orders"
            empty={t("No orders yet.")}
          />
        </Card>

        <Card title={t("Payment methods")} subtitle={t("Received in the last 30 days")}>
          <BarList
            rows={report.paymentMethods.map((row) => ({
              label: row.method,
              value: row.amount,
            }))}
            empty={t("No payments in the last 30 days.")}
          />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card
          title={t("Recent orders")}
          action={
            <Link
              to="/admin/orders"
              className="text-[0.8125rem] font-semibold text-[#1D4771] no-underline hover:underline"
            >
              {t("View all")}
            </Link>
          }
        >
          {recentOrders.length === 0 ? (
            <Empty>{t("No orders yet.")}</Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pr-3 font-semibold">{t("Order")}</th>
                    <th className="pb-3 pr-3 font-semibold">{t("Customer")}</th>
                    <th className="pb-3 pr-3 font-semibold">{t("Status")}</th>
                    <th className="pb-3 pr-3 text-right font-semibold">{t("Total")}</th>
                    <th className="pb-3 text-right font-semibold">{t("Balance")}</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-t border-slate-100">
                      <td className="py-3 pr-3">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[#1D4771] no-underline hover:underline"
                        >
                          {order.id}
                        </Link>
                      </td>
                      <td className="max-w-[180px] truncate py-3 pr-3 text-slate-700">
                        {order.customer}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusPill status={order.status} size="sm" />
                      </td>
                      <td className="py-3 pr-3 text-right font-semibold text-slate-900 tabular-nums">
                        {formatBirr(order.total)}
                      </td>
                      <td className="py-3 text-right tabular-nums">
                        {amountOwed(order) > 0 ? (
                          <span className="font-semibold text-rose-600">
                            {formatBirr(amountOwed(order))}
                          </span>
                        ) : (
                          <span className="text-slate-400">{t("Paid")}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title={t("Top items")} subtitle={t("Sales in the last 30 days")}>
          <BarList
            rows={report.topItems.map((row) => ({
              label: row.item,
              value: row.revenue,
              note: `${row.quantity} pcs`,
            }))}
            color="#2f93a1"
            empty={t("No sales in the last 30 days.")}
          />
        </Card>
      </div>
    </div>
  );
}
