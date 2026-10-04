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
import "./index.css";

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
  { method: "Zemen Bank", amount: 7200, percent: 7.6, color: "#10b981" },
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
    <div className="financial-reports-page">
      {/* Header */}
      <div className="financial-reports-header">
        <div>
          <h1 className="financial-reports-title">Financial Reports</h1>
          <p className="financial-reports-comprehensive-analytics-and">
            Comprehensive analytics and business insights
          </p>
        </div>

        {/* Export buttons */}
        <div className="financial-reports-export-buttons">
          <button onClick={handlePrint} className="financial-reports-print">
            <Printer size={16} /> Print
          </button>
          <button
            onClick={handleExport}
            className="financial-reports-export-pdf"
          >
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="financial-reports-period-selector">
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
      <div className="financial-reports-key-metrics">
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
              className="financial-reports-key-metrics-div"
              style={{
                animation: `financial-reports-fadeIn 0.4s ease-out ${i * 0.1}s backwards`,
              }}
            >
              <div className="financial-reports-key-metrics-div-2">
                <div
                  className="financial-reports-key-metrics-div-3"
                  style={{ background: metric.bg }}
                >
                  <Icon size={22} style={{ color: metric.color }} />
                </div>
                <div
                  className="financial-reports-key-metrics-div-4"
                  style={{ color: isPositive ? "#10b981" : "#ef4444" }}
                >
                  {isPositive ? (
                    <ArrowUpRight size={14} />
                  ) : (
                    <ArrowDownRight size={14} />
                  )}
                  {Math.abs(metric.trend)}%
                </div>
              </div>
              <p className="financial-reports-key-metrics-p">{metric.label}</p>
              <p className="financial-reports-key-metrics-p-2">
                {metric.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Revenue Trend Chart - LINE CHART */}
      <div className="financial-reports-revenue-trend-chart">
        <h3 className="financial-reports-revenue-trend">
          {selectedPeriod === "week"
            ? "Weekly"
            : selectedPeriod === "year"
              ? "Quarterly"
              : "Monthly"}{" "}
          Revenue Trend
        </h3>
        <div className="financial-reports-revenue-trend-chart-div">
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
                className="financial-reports-revenue-trend-chart-svg"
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
                      className="financial-reports-revenue-trend-chart-circle"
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
      <div className="financial-reports-revenue-breakdown-row">
        {/* Revenue by Service */}
        <div className="financial-reports-key-metrics-div">
          <h3 className="financial-reports-revenue-by-service">
            Revenue by Service
          </h3>
          <div className="financial-reports-revenue-by-service-div">
            {REVENUE_BY_SERVICE.map((item) => (
              <div key={item.service}>
                <div className="financial-reports-revenue-by-service-div-2">
                  <span className="financial-reports-revenue-by-service-span">
                    {item.service}
                  </span>
                  <div className="financial-reports-revenue-by-service-div-3">
                    <div className="financial-reports-birr">
                      {item.revenue.toLocaleString()} Birr
                    </div>
                    <div className="financial-reports-orders">
                      {item.orders} orders · {item.percent}%
                    </div>
                  </div>
                </div>
                <div className="financial-reports-revenue-by-service-div-4">
                  <div
                    className="financial-reports-revenue-by-service-div-5"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="financial-reports-key-metrics-div">
          <h3 className="financial-reports-revenue-by-service">
            Payment Methods Breakdown
          </h3>
          <div className="financial-reports-payment-methods-div">
            {PAYMENT_METHODS.map((pm) => (
              <div
                key={pm.method}
                className="financial-reports-payment-methods-div-2"
              >
                <div className="financial-reports-payment-methods-div-3">
                  <div
                    className="financial-reports-payment-methods-div-4"
                    style={{ background: pm.color }}
                  />
                  <span className="financial-reports-payment-methods-span">
                    {pm.method}
                  </span>
                </div>
                <div className="financial-reports-revenue-by-service-div-3">
                  <div
                    className="financial-reports-birr-2"
                    style={{ color: pm.color }}
                  >
                    {pm.amount.toLocaleString()} Birr
                  </div>
                  <div className="financial-reports-orders">{pm.percent}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="financial-reports-bottom-row">
        {/* Revenue by Item */}
        <div className="financial-reports-key-metrics-div">
          <h3 className="financial-reports-revenue-by-service">
            Revenue by Item Type
          </h3>
          <div className="financial-reports-revenue-by-item-div">
            {REVENUE_BY_ITEM.map((item, i) => (
              <div key={i} className="financial-reports-revenue-by-item-div-2">
                <div>
                  <p className="financial-reports-payment-methods-span">
                    {item.item}
                  </p>
                  <p className="financial-reports-items">{item.count} items</p>
                </div>
                <span className="financial-reports-birr-3">
                  {item.revenue.toLocaleString()} Birr
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Customers */}
        <div className="financial-reports-key-metrics-div">
          <h3 className="financial-reports-revenue-by-service">
            Top Customers by Revenue
          </h3>
          <div className="financial-reports-revenue-by-item-div">
            {TOP_CUSTOMERS.map((customer, i) => (
              <div key={i} className="financial-reports-top-customers-div">
                <div className="financial-reports-top-customers-div-2">
                  {customer.name.charAt(0)}
                </div>
                <div className="financial-reports-top-customers-div-3">
                  <p className="financial-reports-payment-methods-span">
                    {customer.name}
                  </p>
                  <p className="financial-reports-items">
                    {customer.orders} orders · Last visit: {customer.lastVisit}
                  </p>
                </div>
                <div className="financial-reports-revenue-by-service-div-3">
                  <p className="financial-reports-birr-3">
                    {customer.spent.toLocaleString()}
                  </p>
                  <p className="financial-reports-orders">Birr</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
