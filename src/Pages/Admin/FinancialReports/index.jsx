import { useState } from "react";
import {
  TrendingUp,
  DollarSign,
  Package,
  Users,
  Calendar,
  Download,
  Printer,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  BarChart3,
  TrendingDown,
} from "lucide-react";

// ── Mock data ──────────────────────────────────────────────
const PERIOD_DATA = {
  week: {
    revenue: 25350,
    orders: 84,
    avgOrderValue: 302,
    customers: 52,
    trend: +8.5,
  },
  month: {
    revenue: 83050,
    orders: 312,
    avgOrderValue: 266,
    customers: 178,
    trend: +12.3,
  },
  year: {
    revenue: 942000,
    orders: 3680,
    avgOrderValue: 256,
    customers: 892,
    trend: +18.7,
  },
};

const REVENUE_BY_SERVICE = [
  { service: "Wash & Fold", revenue: 32400, orders: 1240, percent: 34.4 },
  { service: "Dry Clean", revenue: 28900, orders: 680, percent: 30.7 },
  { service: "Wash & Iron", revenue: 18200, orders: 920, percent: 19.3 },
  { service: "Iron Only", revenue: 14550, orders: 840, percent: 15.6 },
];

const REVENUE_BY_ITEM = [
  { item: "Shirt", revenue: 18900, count: 540 },
  { item: "Trouser", revenue: 16200, count: 360 },
  { item: "Suit", revenue: 14400, count: 120 },
  { item: "Dress", revenue: 12800, count: 160 },
  { item: "Blanket", revenue: 9000, count: 60 },
  { item: "Others", revenue: 12750, count: 380 },
];

const PAYMENT_METHODS = [
  { method: "Cash", amount: 48200, percent: 51.2, color: "#f59e0b" },
  { method: "CBE Birr", amount: 18600, percent: 19.8, color: "#3b82f6" },
  { method: "Telebirr", amount: 14800, percent: 15.7, color: "#8b5cf6" },
  { method: "Awash Bank", amount: 7200, percent: 7.6, color: "#10b981" },
  { method: "Other Banks", amount: 5250, percent: 5.7, color: "#64748b" },
];

const TOP_CUSTOMERS = [
  { name: "Abebe Kebede", orders: 24, spent: 6480, lastVisit: "2 days ago" },
  { name: "Tigist Alemayehu", orders: 18, spent: 4920, lastVisit: "1 day ago" },
  { name: "Dawit Haile", orders: 15, spent: 3990, lastVisit: "Today" },
  { name: "Yonas Tesfaye", orders: 14, spent: 3780, lastVisit: "3 days ago" },
  { name: "Biruk Tadesse", orders: 12, spent: 3240, lastVisit: "5 days ago" },
];

const MONTHLY_TREND = [
  { month: "Aug", revenue: 72400, orders: 280 },
  { month: "Sep", revenue: 78900, orders: 305 },
  { month: "Oct", revenue: 81200, orders: 318 },
  { month: "Nov", revenue: 85600, orders: 332 },
  { month: "Dec", revenue: 92400, orders: 358 },
  { month: "Jan", revenue: 88700, orders: 346 },
  { month: "Feb", revenue: 94200, orders: 368 },
];

const WEEKLY_TREND = [
  { label: "Mon", revenue: 2840 },
  { label: "Tue", revenue: 3120 },
  { label: "Wed", revenue: 2980 },
  { label: "Thu", revenue: 3450 },
  { label: "Fri", revenue: 4120 },
  { label: "Sat", revenue: 5240 },
  { label: "Sun", revenue: 3890 },
];

const YEARLY_TREND = [
  { label: "Q1", revenue: 225000 },
  { label: "Q2", revenue: 248000 },
  { label: "Q3", revenue: 235000 },
  { label: "Q4", revenue: 234000 },
];

export function FinancialReports() {
  const [selectedPeriod, setSelectedPeriod] = useState("month"); // week | month | year
  const data = PERIOD_DATA[selectedPeriod];

  // Select trend data based on period
  const trendData =
    selectedPeriod === "week"
      ? WEEKLY_TREND
      : selectedPeriod === "year"
        ? YEARLY_TREND
        : MONTHLY_TREND;

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    alert(
      "Export to PDF functionality would be implemented here with a PDF generation library like jsPDF or by sending data to a backend endpoint.",
    );
  };

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .period-btn { padding:0.625rem 1.25rem; border:none; background:transparent; color:#64748b; fontWeight:600; fontSize:0.875rem; borderRadius:10px; cursor:pointer; transition:all 0.15s; fontFamily:'Inter',sans-serif; }
        .period-btn.active { background:white; color:#1D4771; boxShadow:0 1px 3px rgba(0,0,0,0.08); }
        .chart-bar { transition: all 0.3s ease; }
        .chart-bar:hover { opacity: 0.8; }
      `}</style>

      {/* Header */}
      <div
        style={{
          marginBottom: "2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "'Plus Jakarta Sans',sans-serif",
              fontWeight: 800,
              fontSize: "1.875rem",
              color: "#0f172a",
              marginBottom: "0.5rem",
            }}
          >
            Financial Reports
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.9375rem" }}>
            Comprehensive analytics and business insights
          </p>
        </div>

        {/* Export buttons */}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            onClick={handlePrint}
            style={{
              padding: "0.625rem 1.125rem",
              borderRadius: "10px",
              border: "2px solid #e2e8f0",
              background: "white",
              color: "#475569",
              fontWeight: 600,
              fontSize: "0.875rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontFamily: "'Inter',sans-serif",
            }}
          >
            <Printer size={16} /> Print
          </button>
          <button
            onClick={handleExport}
            style={{
              padding: "0.625rem 1.125rem",
              borderRadius: "10px",
              border: "none",
              background: "linear-gradient(135deg,#1D4771,#54B6C3)",
              color: "white",
              fontWeight: 700,
              fontSize: "0.875rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontFamily: "'Plus Jakarta Sans',sans-serif",
            }}
          >
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          background: "#f8fafc",
          padding: "0.25rem",
          borderRadius: "12px",
          marginBottom: "1.5rem",
          width: "fit-content",
        }}
      >
        {[
          { v: "week", label: "This Week" },
          { v: "month", label: "This Month" },
          { v: "year", label: "This Year" },
        ].map((opt) => (
          <button
            key={opt.v}
            onClick={() => setSelectedPeriod(opt.v)}
            className={`period-btn${selectedPeriod === opt.v ? " active" : ""}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Key Metrics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "1.25rem",
          marginBottom: "2rem",
        }}
      >
        {[
          {
            label: "Total Revenue",
            value: `${data.revenue.toLocaleString()} Birr`,
            icon: DollarSign,
            color: "#10b981",
            bg: "rgba(16,185,129,0.08)",
            trend: data.trend,
          },
          {
            label: "Total Orders",
            value: data.orders.toLocaleString(),
            icon: Package,
            color: "#3b82f6",
            bg: "rgba(59,130,246,0.08)",
            trend: data.trend - 2,
          },
          {
            label: "Avg Order Value",
            value: `${data.avgOrderValue} Birr`,
            icon: TrendingUp,
            color: "#8b5cf6",
            bg: "rgba(139,92,246,0.08)",
            trend: data.trend + 3,
          },
          {
            label: "Active Customers",
            value: data.customers.toLocaleString(),
            icon: Users,
            color: "#f59e0b",
            bg: "rgba(245,158,11,0.08)",
            trend: data.trend - 5,
          },
        ].map((metric, i) => {
          const Icon = metric.icon;
          const isPositive = metric.trend >= 0;
          return (
            <div
              key={i}
              style={{
                background: "white",
                borderRadius: "16px",
                padding: "1.5rem",
                border: "1px solid #e2e8f0",
                animation: `fadeIn 0.4s ease-out ${i * 0.1}s backwards`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: metric.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon size={22} style={{ color: metric.color }} />
                </div>
                <div
                  style={{
                    marginLeft: "auto",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.25rem",
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    color: isPositive ? "#10b981" : "#ef4444",
                  }}
                >
                  {isPositive ? (
                    <ArrowUpRight size={14} />
                  ) : (
                    <ArrowDownRight size={14} />
                  )}
                  {Math.abs(metric.trend)}%
                </div>
              </div>
              <p
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  marginBottom: "0.375rem",
                }}
              >
                {metric.label}
              </p>
              <p
                style={{
                  fontFamily: "'Plus Jakarta Sans',sans-serif",
                  fontWeight: 800,
                  fontSize: "1.75rem",
                  color: "#0f172a",
                }}
              >
                {metric.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Revenue Trend Chart - LINE CHART */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          padding: "1.5rem",
          border: "1px solid #e2e8f0",
          marginBottom: "1.5rem",
        }}
      >
        <h3
          style={{
            fontFamily: "'Plus Jakarta Sans',sans-serif",
            fontWeight: 700,
            fontSize: "1.125rem",
            color: "#0f172a",
            marginBottom: "1.5rem",
          }}
        >
          {selectedPeriod === "week"
            ? "Weekly"
            : selectedPeriod === "year"
              ? "Quarterly"
              : "Monthly"}{" "}
          Revenue Trend
        </h3>
        <div
          style={{ height: "280px", padding: "1rem 0", position: "relative" }}
        >
          {(() => {
            const width = 800;
            const height = 240;
            const padding = { top: 20, right: 20, bottom: 40, left: 60 };
            const chartWidth = width - padding.left - padding.right;
            const chartHeight = height - padding.top - padding.bottom;

            const minRevenue = Math.min(...trendData.map((d) => d.revenue));
            const maxRevenue = Math.max(...trendData.map((d) => d.revenue));
            const revenueRange = maxRevenue - minRevenue;

            // Create points for the line
            const points = trendData.map((item, i) => {
              const x =
                padding.left + (i / (trendData.length - 1)) * chartWidth;
              const y =
                padding.top +
                chartHeight -
                ((item.revenue - minRevenue) / revenueRange) * chartHeight;
              return { x, y, ...item };
            });

            // Create path string
            const pathD = points
              .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
              .join(" ");

            // Create area fill path
            const areaD = `M ${points[0].x} ${padding.top + chartHeight} L ${points.map((p) => `${p.x} ${p.y}`).join(" L ")} L ${points[points.length - 1].x} ${padding.top + chartHeight} Z`;

            return (
              <svg
                width="100%"
                height="280"
                viewBox={`0 0 ${width} ${height}`}
                style={{ overflow: "visible" }}
              >
                {/* Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                  const y = padding.top + chartHeight - ratio * chartHeight;
                  const value = minRevenue + revenueRange * ratio;
                  return (
                    <g key={i}>
                      <line
                        x1={padding.left}
                        y1={y}
                        x2={padding.left + chartWidth}
                        y2={y}
                        stroke="#f1f5f9"
                        strokeWidth="1"
                      />
                      <text
                        x={padding.left - 10}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="11"
                        fill="#94a3b8"
                        fontFamily="'Inter', sans-serif"
                      >
                        {(value / 1000).toFixed(0)}K
                      </text>
                    </g>
                  );
                })}

                {/* Area fill */}
                <path d={areaD} fill="url(#gradient)" opacity="0.2" />

                {/* Gradient definition */}
                <defs>
                  <linearGradient
                    id="gradient"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#1D4771" />
                    <stop offset="100%" stopColor="#54B6C3" />
                  </linearGradient>
                </defs>

                {/* Line */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="url(#lineGradient)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <defs>
                  <linearGradient
                    id="lineGradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#1D4771" />
                    <stop offset="100%" stopColor="#54B6C3" />
                  </linearGradient>
                </defs>

                {/* Data points */}
                {points.map((point, i) => (
                  <g key={i}>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="5"
                      fill="white"
                      stroke="#1D4771"
                      strokeWidth="3"
                      style={{ cursor: "pointer", transition: "all 0.2s" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.setAttribute("r", "7");
                        e.currentTarget.setAttribute("stroke-width", "4");
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.setAttribute("r", "5");
                        e.currentTarget.setAttribute("stroke-width", "3");
                      }}
                    >
                      <title>
                        {point.label || point.month}:{" "}
                        {point.revenue.toLocaleString()} Birr
                      </title>
                    </circle>

                    {/* X-axis labels */}
                    <text
                      x={point.x}
                      y={padding.top + chartHeight + 25}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="600"
                      fill="#64748b"
                      fontFamily="'Inter', sans-serif"
                    >
                      {point.label || point.month}
                    </text>

                    {/* Value labels above points */}
                    <text
                      x={point.x}
                      y={point.y - 12}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#1D4771"
                      fontFamily="'Plus Jakarta Sans', sans-serif"
                    >
                      {(point.revenue / 1000).toFixed(0)}K
                    </text>
                  </g>
                ))}
              </svg>
            );
          })()}
        </div>
      </div>

      {/* Revenue Breakdown Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.5rem",
          marginBottom: "1.5rem",
        }}
      >
        {/* Revenue by Service */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            padding: "1.5rem",
            border: "1px solid #e2e8f0",
          }}
        >
          <h3
            style={{
              fontFamily: "'Plus Jakarta Sans',sans-serif",
              fontWeight: 700,
              fontSize: "1.0625rem",
              color: "#0f172a",
              marginBottom: "1.25rem",
            }}
          >
            Revenue by Service
          </h3>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {REVENUE_BY_SERVICE.map((item) => (
              <div key={item.service}>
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
                    {item.service}
                  </span>
                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 700,
                        color: "#1D4771",
                      }}
                    >
                      {item.revenue.toLocaleString()} Birr
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                      {item.orders} orders · {item.percent}%
                    </div>
                  </div>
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
                      width: `${item.percent}%`,
                      height: "100%",
                      background: "linear-gradient(90deg, #1D4771, #54B6C3)",
                      borderRadius: "100px",
                      transition: "width 0.3s",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Methods */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            padding: "1.5rem",
            border: "1px solid #e2e8f0",
          }}
        >
          <h3
            style={{
              fontFamily: "'Plus Jakarta Sans',sans-serif",
              fontWeight: 700,
              fontSize: "1.0625rem",
              color: "#0f172a",
              marginBottom: "1.25rem",
            }}
          >
            Payment Methods Breakdown
          </h3>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.875rem",
            }}
          >
            {PAYMENT_METHODS.map((pm) => (
              <div
                key={pm.method}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0.875rem 1rem",
                  background: "#f8fafc",
                  borderRadius: "10px",
                  border: "1px solid #f1f5f9",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: pm.color,
                    }}
                  />
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#0f172a",
                      fontSize: "0.9375rem",
                    }}
                  >
                    {pm.method}
                  </span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div
                    style={{
                      fontFamily: "'Plus Jakarta Sans',sans-serif",
                      fontWeight: 700,
                      color: pm.color,
                      fontSize: "1rem",
                    }}
                  >
                    {pm.amount.toLocaleString()} Birr
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                    {pm.percent}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.5rem",
        }}
      >
        {/* Revenue by Item */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            padding: "1.5rem",
            border: "1px solid #e2e8f0",
          }}
        >
          <h3
            style={{
              fontFamily: "'Plus Jakarta Sans',sans-serif",
              fontWeight: 700,
              fontSize: "1.0625rem",
              color: "#0f172a",
              marginBottom: "1.25rem",
            }}
          >
            Revenue by Item Type
          </h3>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            {REVENUE_BY_ITEM.map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0.75rem 1rem",
                  background: "#f8fafc",
                  borderRadius: "10px",
                  border: "1px solid #f1f5f9",
                }}
              >
                <div>
                  <p
                    style={{
                      fontWeight: 600,
                      color: "#0f172a",
                      fontSize: "0.9375rem",
                    }}
                  >
                    {item.item}
                  </p>
                  <p style={{ fontSize: "0.8125rem", color: "#64748b" }}>
                    {item.count} items
                  </p>
                </div>
                <span
                  style={{
                    fontFamily: "'Plus Jakarta Sans',sans-serif",
                    fontWeight: 700,
                    color: "#10b981",
                    fontSize: "1rem",
                  }}
                >
                  {item.revenue.toLocaleString()} Birr
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Customers */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            padding: "1.5rem",
            border: "1px solid #e2e8f0",
          }}
        >
          <h3
            style={{
              fontFamily: "'Plus Jakarta Sans',sans-serif",
              fontWeight: 700,
              fontSize: "1.0625rem",
              color: "#0f172a",
              marginBottom: "1.25rem",
            }}
          >
            Top Customers by Revenue
          </h3>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            {TOP_CUSTOMERS.map((customer, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.875rem",
                  padding: "0.75rem 1rem",
                  background: "#f8fafc",
                  borderRadius: "10px",
                  border: "1px solid #f1f5f9",
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg,#1D4771,#54B6C3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    flexShrink: 0,
                  }}
                >
                  {customer.name.charAt(0)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    style={{
                      fontWeight: 600,
                      color: "#0f172a",
                      fontSize: "0.9375rem",
                    }}
                  >
                    {customer.name}
                  </p>
                  <p style={{ fontSize: "0.8125rem", color: "#64748b" }}>
                    {customer.orders} orders · Last visit: {customer.lastVisit}
                  </p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p
                    style={{
                      fontFamily: "'Plus Jakarta Sans',sans-serif",
                      fontWeight: 700,
                      color: "#10b981",
                      fontSize: "1rem",
                    }}
                  >
                    {customer.spent.toLocaleString()}
                  </p>
                  <p style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Birr</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
