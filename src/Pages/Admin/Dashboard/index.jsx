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
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .stat-card { background:white; border-radius:16px; padding:1.5rem; border:1px solid #e2e8f0; transition:all 0.2s; }
        .stat-card:hover { transform:translateY(-2px); box-shadow:0 4px 16px rgba(0,0,0,0.08); }
        .chart-bar { transition: all 0.3s ease; }
        .chart-bar:hover { opacity: 0.8; }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1
          style={{
            fontFamily: "'Plus Jakarta Sans',sans-serif",
            fontWeight: 800,
            fontSize: "1.875rem",
            color: "#0f172a",
            marginBottom: "0.5rem",
          }}
        >
          Admin Dashboard
        </h1>
        <p style={{ color: "#64748b", fontSize: "0.9375rem" }}>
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
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "1.25rem",
          marginBottom: "2rem",
        }}
      >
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
                animation: `fadeIn 0.4s ease-out ${i * 0.1}s backwards`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.875rem",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: stat.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon size={24} style={{ color: stat.color }} />
                </div>
                {stat.change !== null && (
                  <div
                    style={{
                      marginLeft: "auto",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.25rem",
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      color: isPositive ? "#10b981" : "#ef4444",
                    }}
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
              <p
                style={{
                  fontSize: "0.8125rem",
                  fontWeight: 600,
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  marginBottom: "0.375rem",
                }}
              >
                {stat.label}
              </p>
              <p
                style={{
                  fontFamily: "'Plus Jakarta Sans',sans-serif",
                  fontWeight: 800,
                  fontSize: "1.875rem",
                  color: "#0f172a",
                }}
              >
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <div
        className="stat-card"
        style={{
          marginBottom: "2rem",
          animation: "fadeIn 0.4s ease-out 0.4s backwards",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1.5rem",
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: "'Plus Jakarta Sans',sans-serif",
                fontWeight: 700,
                fontSize: "1.125rem",
                color: "#0f172a",
                marginBottom: "0.25rem",
              }}
            >
              Revenue Trends
            </h2>
            <p style={{ fontSize: "0.875rem", color: "#64748b" }}>
              Track income over different time periods
            </p>
          </div>
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              background: "#f8fafc",
              padding: "0.25rem",
              borderRadius: "10px",
            }}
          >
            {[
              { v: "today", label: "Today" },
              { v: "week", label: "Week" },
              { v: "month", label: "Month" },
            ].map((opt) => (
              <button
                key={opt.v}
                onClick={() => setRevenueView(opt.v)}
                style={{
                  padding: "0.5rem 1rem",
                  border: "none",
                  background: revenueView === opt.v ? "white" : "transparent",
                  color: revenueView === opt.v ? "#1D4771" : "#64748b",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  borderRadius: "8px",
                  cursor: "pointer",
                  boxShadow:
                    revenueView === opt.v
                      ? "0 1px 3px rgba(0,0,0,0.08)"
                      : "none",
                  transition: "all 0.15s",
                  fontFamily: "'Inter',sans-serif",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bar chart - FIXED */}
        <div
          style={{ height: "280px", padding: "1rem 0", position: "relative" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "1rem",
              height: "100%",
            }}
          >
            {revenueData.map((item, i) => {
              const label = item.time || item.day || item.week;
              const heightPercent = (item.amount / maxRevenue) * 100;
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    height: "100%",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      alignItems: "center",
                      flex: 1,
                      gap: "0.5rem",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        color: "#1D4771",
                      }}
                    >
                      {item.amount.toLocaleString()}
                    </div>
                    <div
                      className="chart-bar"
                      style={{
                        width: "100%",
                        height: `${heightPercent}%`,
                        background:
                          "linear-gradient(180deg, #1D4771 0%, #54B6C3 100%)",
                        borderRadius: "8px 8px 0 0",
                        cursor: "pointer",
                        minHeight: "4px",
                      }}
                      title={`${label}: ${item.amount.toLocaleString()} Birr`}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: "0.8125rem",
                      fontWeight: 600,
                      color: "#64748b",
                      marginTop: "0.75rem",
                    }}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Order Status + Payment Methods Pie Chart */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.25rem",
          animation: "fadeIn 0.4s ease-out 0.5s backwards",
        }}
      >
        {/* Order Status */}
        <div className="stat-card">
          <h3
            style={{
              fontFamily: "'Plus Jakarta Sans',sans-serif",
              fontWeight: 700,
              fontSize: "1.0625rem",
              color: "#0f172a",
              marginBottom: "1.25rem",
            }}
          >
            Order Status Distribution
          </h3>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {ORDER_STATUS.map((item) => {
              const total = ORDER_STATUS.reduce((s, o) => s + o.count, 0);
              const percent = ((item.count / total) * 100).toFixed(0);
              return (
                <div key={item.status}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.9375rem",
                        fontWeight: 600,
                        color: "#0f172a",
                      }}
                    >
                      {item.status}
                    </span>
                    <span
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 700,
                        color: item.color,
                      }}
                    >
                      {item.count} orders ({percent}%)
                    </span>
                  </div>
                  <div
                    style={{
                      height: "8px",
                      background: "#f1f5f9",
                      borderRadius: "100px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${percent}%`,
                        height: "100%",
                        background: item.color,
                        borderRadius: "100px",
                        transition: "width 0.3s",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Revenue by Payment Method - Pie Chart */}
        <div className="stat-card">
          <h3
            style={{
              fontFamily: "'Plus Jakarta Sans',sans-serif",
              fontWeight: 700,
              fontSize: "1.0625rem",
              color: "#0f172a",
              marginBottom: "1.25rem",
            }}
          >
            Revenue by Payment Method
          </h3>

          {(() => {
            const total = PAYMENT_METHODS.reduce((s, p) => s + p.amount, 0);
            let currentAngle = 0;
            const radius = 80;
            const centerX = 100;
            const centerY = 100;

            return (
              <div
                style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}
              >
                {/* Pie Chart SVG */}
                <svg
                  width="200"
                  height="200"
                  viewBox="0 0 200 200"
                  style={{ flexShrink: 0 }}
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
                        style={{
                          transition: "opacity 0.2s",
                          cursor: "pointer",
                        }}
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
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.875rem",
                    flex: 1,
                  }}
                >
                  {PAYMENT_METHODS.map((method, i) => {
                    const percent = ((method.amount / total) * 100).toFixed(1);
                    return (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                        }}
                      >
                        <div
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: "50%",
                            background: method.color,
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p
                            style={{
                              fontSize: "0.875rem",
                              fontWeight: 600,
                              color: "#0f172a",
                              marginBottom: "0.125rem",
                            }}
                          >
                            {method.method}
                          </p>
                          <p
                            style={{ fontSize: "0.8125rem", color: "#64748b" }}
                          >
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
