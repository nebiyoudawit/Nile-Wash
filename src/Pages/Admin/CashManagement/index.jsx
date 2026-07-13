import { useState } from "react";
import {
  Calendar,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Wallet,
  CreditCard,
  Clock,
  ChevronDown,
  Edit2,
  Save,
  X,
} from "lucide-react";

// ── Mock data ──────────────────────────────────────────────
const DAILY_DATA = {
  date: "2026-02-18",
  openingBalance: 1000,
  expectedIncome: 2450, // from orders due today
  actualEarnings: 2380,
  difference: -70,
  cashCollected: 1580,
  onlinePayments: 800,
  outstandingOrders: [
    { id: "LS-007", customer: "Abebe Kebede", due: 180 },
    { id: "LS-003", customer: "Tigist Alemayehu", due: 240 },
    { id: "LS-009", customer: "Yonas Tesfaye", due: 460 },
  ],
  endOfDayCounted: null,
  reconciled: false,
};

const WEEKLY_DATA = [
  {
    date: "Mon, Feb 12",
    opening: 1000,
    collected: 2840,
    online: 1120,
    total: 3960,
  },
  {
    date: "Tue, Feb 13",
    opening: 1200,
    collected: 3120,
    online: 980,
    total: 4100,
  },
  {
    date: "Wed, Feb 14",
    opening: 1100,
    collected: 2980,
    online: 1240,
    total: 4220,
  },
  {
    date: "Thu, Feb 15",
    opening: 950,
    collected: 3450,
    online: 1180,
    total: 4630,
  },
  {
    date: "Fri, Feb 16",
    opening: 1000,
    collected: 4120,
    online: 1520,
    total: 5640,
  },
  {
    date: "Sat, Feb 17",
    opening: 1200,
    collected: 5240,
    online: 2180,
    total: 7420,
  },
  {
    date: "Sun, Feb 17",
    opening: 1200,
    collected: 3890,
    online: 1540,
    total: 5430,
  },
];

const MONTHLY_DATA = [
  {
    week: "Week 1",
    opening: 1050,
    collected: 14200,
    online: 4250,
    total: 18450,
  },
  {
    week: "Week 2",
    opening: 1100,
    collected: 16800,
    online: 4400,
    total: 21200,
  },
  {
    week: "Week 3",
    opening: 980,
    collected: 15200,
    online: 4600,
    total: 19800,
  },
  {
    week: "Week 4",
    opening: 1000,
    collected: 18400,
    online: 5200,
    total: 23600,
  },
];

export function CashManagement() {
  const [view, setView] = useState("daily"); // daily | weekly | monthly
  const [dailyData, setDailyData] = useState(DAILY_DATA);
  const [editingOpening, setEditingOpening] = useState(false);
  const [newOpening, setNewOpening] = useState(dailyData.openingBalance);
  const [editingCounted, setEditingCounted] = useState(false);
  const [countedAmount, setCountedAmount] = useState("");

  const handleSaveOpening = () => {
    setDailyData({ ...dailyData, openingBalance: newOpening });
    setEditingOpening(false);
  };

  const handleReconcile = () => {
    if (!countedAmount) return;
    const counted = Number(countedAmount);
    const expected = dailyData.openingBalance + dailyData.cashCollected;
    const diff = counted - expected;
    setDailyData({
      ...dailyData,
      endOfDayCounted: counted,
      difference: diff,
      reconciled: true,
    });
    setEditingCounted(false);
  };

  const expectedCash = dailyData.openingBalance + dailyData.cashCollected;

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .view-btn { padding:0.625rem 1.25rem; border:none; background:transparent; color:#64748b; fontWeight:600; fontSize:0.875rem; borderRadius:10px; cursor:pointer; transition:all 0.15s; fontFamily:'Inter',sans-serif; }
        .view-btn.active { background:white; color:#1D4771; boxShadow:0 1px 3px rgba(0,0,0,0.08); }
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
          Cash Management
        </h1>
        <p style={{ color: "#64748b", fontSize: "0.9375rem" }}>
          Track cash flow, reconcile drawer, and monitor outstanding payments
        </p>
      </div>

      {/* View Selector */}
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
          { v: "daily", label: "Daily" },
          { v: "weekly", label: "Weekly" },
          { v: "monthly", label: "Monthly" },
        ].map((opt) => (
          <button
            key={opt.v}
            onClick={() => setView(opt.v)}
            className={`view-btn${view === opt.v ? " active" : ""}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* ══ DAILY VIEW ══════════════════════════════════════ */}
      {view === "daily" && (
        <>
          {/* Top row: Opening + Expected + Actual */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "1.25rem",
              marginBottom: "1.5rem",
            }}
          >
            {/* Opening Balance */}
            <div
              style={{
                background: "white",
                borderRadius: "16px",
                padding: "1.5rem",
                border: "1px solid #e2e8f0",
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
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: "rgba(139,92,246,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Wallet size={20} style={{ color: "#8b5cf6" }} />
                </div>
                {!editingOpening ? (
                  <button
                    onClick={() => {
                      setEditingOpening(true);
                      setNewOpening(dailyData.openingBalance);
                    }}
                    style={{
                      marginLeft: "auto",
                      width: 28,
                      height: 28,
                      borderRadius: 7,
                      border: "1px solid #e2e8f0",
                      background: "white",
                      color: "#64748b",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Edit2 size={13} />
                  </button>
                ) : null}
              </div>
              <p
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  marginBottom: "0.5rem",
                }}
              >
                Morning Opening
              </p>
              {!editingOpening ? (
                <p
                  style={{
                    fontFamily: "'Plus Jakarta Sans',sans-serif",
                    fontWeight: 800,
                    fontSize: "1.75rem",
                    color: "#8b5cf6",
                  }}
                >
                  {dailyData.openingBalance.toLocaleString()} Birr
                </p>
              ) : (
                <div
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    marginTop: "0.5rem",
                  }}
                >
                  <input
                    type="number"
                    value={newOpening}
                    onChange={(e) => setNewOpening(Number(e.target.value))}
                    style={{
                      flex: 1,
                      padding: "0.5rem 0.75rem",
                      border: "1.5px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "0.9375rem",
                      fontFamily: "'Plus Jakarta Sans',sans-serif",
                      fontWeight: 700,
                      outline: "none",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#54B6C3")}
                    onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
                  />
                  <button
                    onClick={handleSaveOpening}
                    style={{
                      padding: "0.5rem 0.75rem",
                      borderRadius: 8,
                      border: "none",
                      background: "linear-gradient(135deg,#1D4771,#54B6C3)",
                      color: "white",
                      fontWeight: 600,
                      fontSize: "0.75rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.25rem",
                      fontFamily: "'Inter',sans-serif",
                    }}
                  >
                    <Save size={13} />
                  </button>
                  <button
                    onClick={() => {
                      setEditingOpening(false);
                      setNewOpening(dailyData.openingBalance);
                    }}
                    style={{
                      padding: "0.5rem",
                      borderRadius: 8,
                      border: "1px solid #e2e8f0",
                      background: "white",
                      color: "#64748b",
                      cursor: "pointer",
                    }}
                  >
                    <X size={13} />
                  </button>
                </div>
              )}
            </div>

            {/* Expected Income */}
            <div
              style={{
                background: "white",
                borderRadius: "16px",
                padding: "1.5rem",
                border: "1px solid #e2e8f0",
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
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: "rgba(59,130,246,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <TrendingUp size={20} style={{ color: "#3b82f6" }} />
                </div>
              </div>
              <p
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  marginBottom: "0.5rem",
                }}
              >
                Expected Income
              </p>
              <p
                style={{
                  fontFamily: "'Plus Jakarta Sans',sans-serif",
                  fontWeight: 800,
                  fontSize: "1.75rem",
                  color: "#3b82f6",
                }}
              >
                {dailyData.expectedIncome.toLocaleString()} Birr
              </p>
              <p
                style={{
                  fontSize: "0.8125rem",
                  color: "#64748b",
                  marginTop: "0.375rem",
                }}
              >
                From orders due today
              </p>
            </div>

            {/* Actual Earnings */}
            <div
              style={{
                background: "white",
                borderRadius: "16px",
                padding: "1.5rem",
                border: "1px solid #e2e8f0",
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
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: "rgba(16,185,129,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <DollarSign size={20} style={{ color: "#10b981" }} />
                </div>
              </div>
              <p
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  marginBottom: "0.5rem",
                }}
              >
                Actual Earnings
              </p>
              <p
                style={{
                  fontFamily: "'Plus Jakarta Sans',sans-serif",
                  fontWeight: 800,
                  fontSize: "1.75rem",
                  color: "#10b981",
                }}
              >
                {dailyData.actualEarnings.toLocaleString()} Birr
              </p>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.375rem",
                  marginTop: "0.375rem",
                }}
              >
                {dailyData.difference >= 0 ? (
                  <CheckCircle size={14} style={{ color: "#10b981" }} />
                ) : (
                  <AlertCircle size={14} style={{ color: "#ef4444" }} />
                )}
                <span
                  style={{
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    color: dailyData.difference >= 0 ? "#10b981" : "#ef4444",
                  }}
                >
                  {dailyData.difference >= 0 ? "+" : ""}
                  {dailyData.difference} Birr vs expected
                </span>
              </div>
            </div>
          </div>

          {/* Payment breakdown + Outstanding */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1.25rem",
              marginBottom: "1.5rem",
            }}
          >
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
                  fontSize: "1rem",
                  color: "#0f172a",
                  marginBottom: "1.25rem",
                }}
              >
                Payment Breakdown
              </h3>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <div
                  style={{
                    padding: "1rem 1.25rem",
                    background: "#f8fafc",
                    borderRadius: "12px",
                    border: "1px solid #f1f5f9",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                      }}
                    >
                      <Wallet size={18} style={{ color: "#f59e0b" }} />
                      <span
                        style={{
                          fontWeight: 600,
                          color: "#0f172a",
                          fontSize: "0.9375rem",
                        }}
                      >
                        Cash Collected
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: "'Plus Jakarta Sans',sans-serif",
                        fontWeight: 700,
                        color: "#f59e0b",
                        fontSize: "1.125rem",
                      }}
                    >
                      {dailyData.cashCollected.toLocaleString()} Birr
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    padding: "1rem 1.25rem",
                    background: "#f8fafc",
                    borderRadius: "12px",
                    border: "1px solid #f1f5f9",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                      }}
                    >
                      <CreditCard size={18} style={{ color: "#3b82f6" }} />
                      <span
                        style={{
                          fontWeight: 600,
                          color: "#0f172a",
                          fontSize: "0.9375rem",
                        }}
                      >
                        Online Payments
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: "'Plus Jakarta Sans',sans-serif",
                        fontWeight: 700,
                        color: "#3b82f6",
                        fontSize: "1.125rem",
                      }}
                    >
                      {dailyData.onlinePayments.toLocaleString()} Birr
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    padding: "1rem 1.25rem",
                    background:
                      "linear-gradient(135deg,rgba(16,185,129,0.08),rgba(16,185,129,0.03))",
                    borderRadius: "12px",
                    border: "1.5px solid rgba(16,185,129,0.2)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 700,
                        color: "#059669",
                        fontSize: "0.9375rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}
                    >
                      Total Today
                    </span>
                    <span
                      style={{
                        fontFamily: "'Plus Jakarta Sans',sans-serif",
                        fontWeight: 800,
                        color: "#10b981",
                        fontSize: "1.25rem",
                      }}
                    >
                      {dailyData.actualEarnings.toLocaleString()} Birr
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Outstanding Orders */}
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
                  fontSize: "1rem",
                  color: "#0f172a",
                  marginBottom: "1.25rem",
                }}
              >
                Outstanding Orders
              </h3>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                {dailyData.outstandingOrders.map((order) => (
                  <div
                    key={order.id}
                    style={{
                      padding: "0.875rem 1rem",
                      background: "#fef3c7",
                      borderRadius: "10px",
                      border: "1px solid #fde68a",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <p
                        style={{
                          fontFamily: "'Plus Jakarta Sans',sans-serif",
                          fontWeight: 700,
                          color: "#92400e",
                          fontSize: "0.9375rem",
                        }}
                      >
                        {order.id}
                      </p>
                      <p style={{ fontSize: "0.8125rem", color: "#b45309" }}>
                        {order.customer}
                      </p>
                    </div>
                    <span
                      style={{
                        fontFamily: "'Plus Jakarta Sans',sans-serif",
                        fontWeight: 800,
                        color: "#f59e0b",
                        fontSize: "1rem",
                      }}
                    >
                      {order.due.toLocaleString()} Birr
                    </span>
                  </div>
                ))}
                {dailyData.outstandingOrders.length === 0 && (
                  <div
                    style={{
                      padding: "2rem",
                      textAlign: "center",
                      color: "#94a3b8",
                    }}
                  >
                    <CheckCircle
                      size={36}
                      style={{
                        margin: "0 auto 0.75rem",
                        color: "#10b981",
                        opacity: 0.4,
                      }}
                    />
                    <p style={{ fontSize: "0.875rem" }}>
                      All orders collected!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* End of Day Reconciliation */}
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
                fontSize: "1rem",
                color: "#0f172a",
                marginBottom: "1.25rem",
                display: "flex",
                alignItems: "center",
                gap: "0.625rem",
              }}
            >
              <Clock size={18} style={{ color: "#1D4771" }} />
              End of Day Reconciliation
            </h3>

            {!dailyData.reconciled ? (
              <div>
                <div
                  style={{
                    padding: "1.25rem",
                    background: "#f8fafc",
                    borderRadius: "12px",
                    border: "1px solid #f1f5f9",
                    marginBottom: "1.25rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <span style={{ color: "#64748b", fontSize: "0.9375rem" }}>
                      Opening Balance
                    </span>
                    <span style={{ fontWeight: 600, color: "#0f172a" }}>
                      {dailyData.openingBalance.toLocaleString()} Birr
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <span style={{ color: "#64748b", fontSize: "0.9375rem" }}>
                      + Cash Collected
                    </span>
                    <span style={{ fontWeight: 600, color: "#10b981" }}>
                      +{dailyData.cashCollected.toLocaleString()} Birr
                    </span>
                  </div>
                  <div
                    style={{
                      height: 1,
                      background: "#e2e8f0",
                      margin: "0.75rem 0",
                    }}
                  />
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span
                      style={{
                        fontFamily: "'Plus Jakarta Sans',sans-serif",
                        fontWeight: 700,
                        color: "#0f172a",
                        fontSize: "1rem",
                      }}
                    >
                      Expected in Drawer
                    </span>
                    <span
                      style={{
                        fontFamily: "'Plus Jakarta Sans',sans-serif",
                        fontWeight: 800,
                        color: "#1D4771",
                        fontSize: "1.25rem",
                      }}
                    >
                      {expectedCash.toLocaleString()} Birr
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    alignItems: "flex-end",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <label
                      style={{
                        display: "block",
                        fontSize: "0.8125rem",
                        fontWeight: 600,
                        color: "#475569",
                        marginBottom: "0.375rem",
                      }}
                    >
                      Actual Cash Counted
                    </label>
                    <input
                      type="number"
                      value={countedAmount}
                      onChange={(e) => setCountedAmount(e.target.value)}
                      placeholder="Enter counted amount..."
                      style={{
                        width: "100%",
                        padding: "0.75rem 1rem",
                        border: "1.5px solid #e2e8f0",
                        borderRadius: "10px",
                        fontSize: "0.9375rem",
                        fontFamily: "'Plus Jakarta Sans',sans-serif",
                        fontWeight: 600,
                        outline: "none",
                        transition: "all 0.2s",
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "#54B6C3")}
                      onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
                    />
                  </div>
                  <button
                    onClick={handleReconcile}
                    disabled={!countedAmount}
                    style={{
                      padding: "0.75rem 1.5rem",
                      borderRadius: "10px",
                      border: "none",
                      background: countedAmount
                        ? "linear-gradient(135deg,#10b981,#059669)"
                        : "#e2e8f0",
                      color: countedAmount ? "white" : "#94a3b8",
                      fontWeight: 700,
                      fontSize: "0.9375rem",
                      cursor: countedAmount ? "pointer" : "not-allowed",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      fontFamily: "'Plus Jakarta Sans',sans-serif",
                    }}
                  >
                    <CheckCircle size={16} /> Record Cash Count
                  </button>
                </div>
              </div>
            ) : (
              <div
                style={{
                  padding: "1.25rem",
                  background: dailyData.difference >= 0 ? "#f0fdf4" : "#fef2f2",
                  borderRadius: "12px",
                  border: `1.5px solid ${dailyData.difference >= 0 ? "#86efac" : "#fecaca"}`,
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
                  {dailyData.difference >= 0 ? (
                    <CheckCircle size={24} style={{ color: "#10b981" }} />
                  ) : (
                    <AlertCircle size={24} style={{ color: "#ef4444" }} />
                  )}
                  <div>
                    <p
                      style={{
                        fontWeight: 700,
                        color:
                          dailyData.difference >= 0 ? "#15803d" : "#991b1b",
                        fontSize: "1rem",
                      }}
                    >
                      {dailyData.difference >= 0
                        ? "Cash Balanced ✓"
                        : "Cash Shortage"}
                    </p>
                    <p
                      style={{
                        fontSize: "0.875rem",
                        color:
                          dailyData.difference >= 0 ? "#16a34a" : "#dc2626",
                      }}
                    >
                      Reconciliation completed
                    </p>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "0.5rem",
                  }}
                >
                  <span style={{ color: "#64748b" }}>Expected:</span>
                  <span style={{ fontWeight: 600 }}>
                    {expectedCash.toLocaleString()} Birr
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "0.5rem",
                  }}
                >
                  <span style={{ color: "#64748b" }}>Counted:</span>
                  <span style={{ fontWeight: 600 }}>
                    {dailyData.endOfDayCounted.toLocaleString()} Birr
                  </span>
                </div>
                <div
                  style={{
                    height: 1,
                    background:
                      dailyData.difference >= 0 ? "#d1fae5" : "#fecaca",
                    margin: "0.75rem 0",
                  }}
                />
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <span
                    style={{
                      fontWeight: 700,
                      color: dailyData.difference >= 0 ? "#15803d" : "#991b1b",
                    }}
                  >
                    Difference:
                  </span>
                  <span
                    style={{
                      fontFamily: "'Plus Jakarta Sans',sans-serif",
                      fontWeight: 800,
                      color: dailyData.difference >= 0 ? "#10b981" : "#ef4444",
                      fontSize: "1.125rem",
                    }}
                  >
                    {dailyData.difference >= 0 ? "+" : ""}
                    {dailyData.difference} Birr
                  </span>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ══ WEEKLY VIEW ═════════════════════════════════════ */}
      {view === "weekly" && (
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
            overflow: "hidden",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{
                    background: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  {["Date", "Opening", "Cash Collected", "Online", "Total"].map(
                    (h) => (
                      <th
                        key={h}
                        style={{
                          padding: "1rem",
                          textAlign: "left",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          color: "#94a3b8",
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {WEEKLY_DATA.map((day, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "1rem" }}>
                      <span style={{ fontWeight: 600, color: "#0f172a" }}>
                        {day.date}
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span style={{ color: "#8b5cf6", fontWeight: 600 }}>
                        {day.opening.toLocaleString()} Birr
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span style={{ color: "#f59e0b", fontWeight: 600 }}>
                        {day.collected.toLocaleString()} Birr
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span style={{ color: "#3b82f6", fontWeight: 600 }}>
                        {day.online.toLocaleString()} Birr
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span
                        style={{
                          fontFamily: "'Plus Jakarta Sans',sans-serif",
                          fontWeight: 800,
                          color: "#10b981",
                          fontSize: "1rem",
                        }}
                      >
                        {day.total.toLocaleString()} Birr
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══ MONTHLY VIEW ════════════════════════════════════ */}
      {view === "monthly" && (
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
            overflow: "hidden",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{
                    background: "#f8fafc",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  {[
                    "Period",
                    "Opening",
                    "Cash Collected",
                    "Online",
                    "Total",
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "1rem",
                        textAlign: "left",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        color: "#94a3b8",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MONTHLY_DATA.map((week, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "1rem" }}>
                      <span style={{ fontWeight: 600, color: "#0f172a" }}>
                        {week.week}
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span style={{ color: "#8b5cf6", fontWeight: 600 }}>
                        {week.opening.toLocaleString()} Birr
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span style={{ color: "#f59e0b", fontWeight: 600 }}>
                        {week.collected.toLocaleString()} Birr
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span style={{ color: "#3b82f6", fontWeight: 600 }}>
                        {week.online.toLocaleString()} Birr
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span
                        style={{
                          fontFamily: "'Plus Jakarta Sans',sans-serif",
                          fontWeight: 800,
                          color: "#10b981",
                          fontSize: "1.125rem",
                        }}
                      >
                        {week.total.toLocaleString()} Birr
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
