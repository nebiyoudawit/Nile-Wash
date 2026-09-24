import { useState } from "react";
import {
  TrendingUp,
  DollarSign,
  Package,
  Wallet,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import "./index.css";

// ── Mock data ──────────────────────────────────────────────
const TODAY_STATS = {
  revenue: 3450,
  orders: 18,
  cashInDrawer: 2800,
  pendingPickups: 7,
  revenueChange: +12.5,
  ordersChange: -3.2,
};

const REVENUE_DATA = {
  today: [
    { time: "9 AM", amount: 240 },
    { time: "10 AM", amount: 480 },
    { time: "11 AM", amount: 650 },
    { time: "12 PM", amount: 920 },
    { time: "1 PM", amount: 1180 },
    { time: "2 PM", amount: 1520 },
    { time: "3 PM", amount: 1980 },
    { time: "4 PM", amount: 2450 },
    { time: "5 PM", amount: 2890 },
    { time: "6 PM", amount: 3450 },
  ],
  week: [
    { day: "Mon", amount: 2840 },
    { day: "Tue", amount: 3120 },
    { day: "Wed", amount: 2980 },
    { day: "Thu", amount: 3450 },
    { day: "Fri", amount: 4120 },
    { day: "Sat", amount: 5240 },
    { day: "Sun", amount: 3890 },
  ],
  month: [
    { week: "Week 1", amount: 18450 },
    { week: "Week 2", amount: 21200 },
    { week: "Week 3", amount: 19800 },
    { week: "Week 4", amount: 23600 },
  ],
};

const ORDER_STATUS = [
  { status: "New", count: 5, color: "#3b82f6" },
  { status: "Washing", count: 8, color: "#f59e0b" },
  { status: "Ready", count: 7, color: "#10b981" },
  { status: "Delivered", count: 12, color: "#64748b" },
];

const PAYMENT_METHODS = [
  { method: "Cash", amount: 48200, color: "#f59e0b" },
  { method: "CBE Birr", amount: 18600, color: "#3b82f6" },
  { method: "Telebirr", amount: 14800, color: "#8b5cf6" },
  { method: "Bank Transfer", amount: 12450, color: "#10b981" },
];

export function AdminDashboard() {
  const [revenueView, setRevenueView] = useState("today"); // today | week | month

  const revenueData = REVENUE_DATA[revenueView];
  const maxRevenue = Math.max(...revenueData.map((d) => d.amount));

  return (
    <div className="admin-dashboard-page">
      {/* Header */}
      <div className="admin-dashboard-header">
        <h1 className="admin-dashboard-title">Admin Dashboard</h1>
        <p className="admin-dashboard-overview-of-business">
          Overview of business performance ·{" "}
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="admin-dashboard-stats-grid">
        {[
          {
            label: "Today's Revenue",
            value: `${TODAY_STATS.revenue.toLocaleString()} Birr`,
            change: TODAY_STATS.revenueChange,
            icon: DollarSign,
            color: "#10b981",
            bg: "rgba(16,185,129,0.08)",
          },
          {
            label: "Orders Today",
            value: TODAY_STATS.orders,
            change: TODAY_STATS.ordersChange,
            icon: Package,
            color: "#3b82f6",
            bg: "rgba(59,130,246,0.08)",
          },
          {
            label: "Cash in Drawer",
            value: `${TODAY_STATS.cashInDrawer.toLocaleString()} Birr`,
            change: null,
            icon: Wallet,
            color: "#f59e0b",
            bg: "rgba(245,158,11,0.08)",
          },
          {
            label: "Pending Pickups",
            value: TODAY_STATS.pendingPickups,
            change: null,
            icon: Clock,
            color: "#8b5cf6",
            bg: "rgba(139,92,246,0.08)",
          },
        ].map((stat, i) => {
          const Icon = stat.icon;
          const isPositive = stat.change && stat.change > 0;
          return (
            <div
              key={i}
              className="stat-card"
              style={{
                animation: `admin-dashboard-fadeIn 0.4s ease-out ${i * 0.1}s backwards`,
              }}
            >
              <div className="admin-dashboard-stats-grid-div">
                <div
                  className="admin-dashboard-stats-grid-div-2"
                  style={{ background: stat.bg }}
                >
                  <Icon size={24} style={{ color: stat.color }} />
                </div>
                {stat.change !== null && (
                  <div
                    className="admin-dashboard-stats-grid-div-3"
                    style={{ color: isPositive ? "#10b981" : "#ef4444" }}
                  >
                    {isPositive ? (
                      <ArrowUpRight size={16} />
                    ) : (
                      <ArrowDownRight size={16} />
                    )}
                    {Math.abs(stat.change)}%
                  </div>
                )}
              </div>
              <p className="admin-dashboard-stats-grid-p">{stat.label}</p>
              <p className="admin-dashboard-stats-grid-p-2">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <div className="admin-dashboard-revenue-chart stat-card">
        <div className="admin-dashboard-revenue-chart-div">
          <div>
            <h2 className="admin-dashboard-revenue-trends">Revenue Trends</h2>
            <p className="admin-dashboard-track-income-over">
              Track income over different time periods
            </p>
          </div>
          <div className="admin-dashboard-revenue-chart-div-2">
            {[
              { v: "today", label: "Today" },
              { v: "week", label: "Week" },
              { v: "month", label: "Month" },
            ].map((opt) => (
              <button
                key={opt.v}
                onClick={() => setRevenueView(opt.v)}
                className="admin-dashboard-revenue-chart-button"
                style={{
                  background: revenueView === opt.v ? "white" : "transparent",
                  color: revenueView === opt.v ? "#1D4771" : "#64748b",
                  boxShadow:
                    revenueView === opt.v
                      ? "0 1px 3px rgba(0,0,0,0.08)"
                      : "none",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bar chart - FIXED */}
        <div className="admin-dashboard-bar-chart-fixed">
          <div className="admin-dashboard-bar-chart-fixed-div">
            {revenueData.map((item, i) => {
              const label = item.time || item.day || item.week;
              const heightPercent = (item.amount / maxRevenue) * 100;
              return (
                <div key={i} className="admin-dashboard-bar-chart-fixed-div-2">
                  <div className="admin-dashboard-bar-chart-fixed-div-3">
                    <div className="admin-dashboard-bar-chart-fixed-div-4">
                      {item.amount.toLocaleString()}
                    </div>
                    <div
                      className="admin-dashboard-bar-chart-fixed-div-5 chart-bar"
                      style={{ height: `${heightPercent}%` }}
                      title={`${label}: ${item.amount.toLocaleString()} Birr`}
                    />
                  </div>
                  <span className="admin-dashboard-bar-chart-fixed-span">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Order Status + Payment Methods Pie Chart */}
      <div className="admin-dashboard-bottom-row-order">
        {/* Order Status */}
        <div className="stat-card">
          <h3 className="admin-dashboard-order-status-distribution">
            Order Status Distribution
          </h3>
          <div className="admin-dashboard-order-status-div">
            {ORDER_STATUS.map((item) => {
              const total = ORDER_STATUS.reduce((s, o) => s + o.count, 0);
              const percent = ((item.count / total) * 100).toFixed(0);
              return (
                <div key={item.status}>
                  <div className="admin-dashboard-order-status-div-2">
                    <span className="admin-dashboard-order-status-span">
                      {item.status}
                    </span>
                    <span
                      className="admin-dashboard-orders"
                      style={{ color: item.color }}
                    >
                      {item.count} orders ({percent}%)
                    </span>
                  </div>
                  <div className="admin-dashboard-order-status-div-3">
                    <div
                      className="admin-dashboard-order-status-div-4"
                      style={{ width: `${percent}%`, background: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Revenue by Payment Method - Pie Chart */}
        <div className="stat-card">
          <h3 className="admin-dashboard-order-status-distribution">
            Revenue by Payment Method
          </h3>

          {(() => {
            const total = PAYMENT_METHODS.reduce((s, p) => s + p.amount, 0);
            let currentAngle = 0;
            const radius = 80;
            const centerX = 100;
            const centerY = 100;

            return (
              <div className="admin-dashboard-revenue-by-payment-div">
                {/* Pie Chart SVG */}
                <svg
                  width="200"
                  height="200"
                  viewBox="0 0 200 200"
                  className="admin-dashboard-pie-chart-svg"
                >
                  {PAYMENT_METHODS.map((method, i) => {
                    const percent = (method.amount / total) * 100;
                    const angle = (percent / 100) * 360;
                    const startAngle = currentAngle;
                    const endAngle = currentAngle + angle;

                    // Calculate arc path
                    const startRad = (startAngle - 90) * (Math.PI / 180);
                    const endRad = (endAngle - 90) * (Math.PI / 180);

                    const x1 = centerX + radius * Math.cos(startRad);
                    const y1 = centerY + radius * Math.sin(startRad);
                    const x2 = centerX + radius * Math.cos(endRad);
                    const y2 = centerY + radius * Math.sin(endRad);

                    const largeArc = angle > 180 ? 1 : 0;

                    const path = `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;

                    currentAngle = endAngle;

                    return (
                      <path
                        key={i}
                        d={path}
                        fill={method.color}
                        stroke="white"
                        strokeWidth="2"
                        className="admin-dashboard-pie-chart-svg-path"
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.opacity = "0.8")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.opacity = "1")
                        }
                      >
                        <title>
                          {method.method}: {percent.toFixed(1)}%
                        </title>
                      </path>
                    );
                  })}
                </svg>

                {/* Legend */}
                <div className="admin-dashboard-legend">
                  {PAYMENT_METHODS.map((method, i) => {
                    const percent = ((method.amount / total) * 100).toFixed(1);
                    return (
                      <div key={i} className="admin-dashboard-legend-div">
                        <div
                          className="admin-dashboard-legend-div-2"
                          style={{ background: method.color }}
                        />
                        <div className="admin-dashboard-legend-div-3">
                          <p className="admin-dashboard-legend-p">
                            {method.method}
                          </p>
                          <p className="admin-dashboard-birr">
                            {percent}% · {method.amount.toLocaleString()} Birr
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
