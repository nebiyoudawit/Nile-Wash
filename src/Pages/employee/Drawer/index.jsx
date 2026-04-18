import { useState } from "react";
import {
  Banknote, CreditCard, Smartphone, Building2,
  ChevronLeft, ChevronRight, TrendingUp, Wallet,
  Receipt, Clock, CheckCircle, Copy
} from "lucide-react";

const PAYMENT_METHODS = [
  { key: "cash",      label: "Cash",       icon: Banknote,    color: "#10b981", bg: "#f0fdf4" },
  { key: "telebirr",  label: "Telebirr",   icon: Smartphone,  color: "#8b5cf6", bg: "#f5f3ff" },
  { key: "cbe",       label: "CBE Birr",   icon: Building2,   color: "#1D4771", bg: "#eff6ff" },
  { key: "awash",     label: "Awash Bank", icon: Building2,   color: "#f59e0b", bg: "#fffbeb" },
  { key: "dashen",    label: "Dashen Bank",icon: Building2,   color: "#54B6C3", bg: "#f0f9ff" },
  { key: "abyssinia", label: "Abyssinia",  icon: Building2,   color: "#ec4899", bg: "#fdf4ff" },
];

const PAYMENT_ACCOUNTS = [
  { method: "telebirr",  type: "phone",   label: "Telebirr",    value: "+251 911 234 567",    name: "Nile Wash",    icon: Smartphone, color: "#8b5cf6", bg: "#f5f3ff" },
  { method: "cbe",       type: "account", label: "CBE Birr",    value: "1000 4567 8901 2345", name: "Nile Wash PLC",icon: Building2,  color: "#1D4771", bg: "#eff6ff" },
  { method: "awash",     type: "account", label: "Awash Bank",  value: "0123 4567 8901",       name: "Nile Wash PLC",icon: Building2,  color: "#f59e0b", bg: "#fffbeb" },
  { method: "dashen",    type: "account", label: "Dashen Bank", value: "0112 2334 4556",       name: "Nile Wash PLC",icon: Building2,  color: "#54B6C3", bg: "#f0f9ff" },
  { method: "abyssinia", type: "account", label: "Abyssinia",   value: "1234 5678 9012",       name: "Nile Wash PLC",icon: Building2,  color: "#ec4899", bg: "#fdf4ff" },
];

const MOCK_TRANSACTIONS = [
  { id: "TXN-001", time: "08:14", orderId: "LS-021", method: "cash",      amount: 320 },
  { id: "TXN-002", time: "08:47", orderId: "LS-018", method: "telebirr",  amount: 180 },
  { id: "TXN-003", time: "09:03", orderId: "LS-022", method: "cbe",       amount: 450 },
  { id: "TXN-004", time: "09:31", orderId: "LS-019", method: "cash",      amount: 260 },
  { id: "TXN-005", time: "10:05", orderId: "LS-023", method: "awash",     amount: 390 },
  { id: "TXN-006", time: "10:28", orderId: "LS-015", method: "cash",      amount: 140 },
  { id: "TXN-007", time: "11:00", orderId: "LS-024", method: "telebirr",  amount: 510 },
  { id: "TXN-008", time: "11:42", orderId: "LS-020", method: "dashen",    amount: 220 },
  { id: "TXN-009", time: "12:15", orderId: "LS-025", method: "cash",      amount: 370 },
  { id: "TXN-010", time: "13:02", orderId: "LS-026", method: "abyssinia", amount: 290 },
  { id: "TXN-011", time: "13:44", orderId: "LS-027", method: "cbe",       amount: 480 },
  { id: "TXN-012", time: "14:20", orderId: "LS-028", method: "cash",      amount: 160 },
  { id: "TXN-013", time: "14:55", orderId: "LS-029", method: "telebirr",  amount: 340 },
  { id: "TXN-014", time: "15:30", orderId: "LS-030", method: "awash",     amount: 270 },
  { id: "TXN-015", time: "16:08", orderId: "LS-031", method: "cash",      amount: 430 },
];

const OPENING_CASH = 1000; // starting cash in drawer

export function Drawer() {
  const [transactions] = useState(MOCK_TRANSACTIONS);
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedKey, setCopiedKey] = useState(null);
  const itemsPerPage = 5;

  const handleCopy = (value, key) => {
    // Fallback method that doesn't require Clipboard API permissions
    const textArea = document.createElement("textarea");
    textArea.value = value.replace(/\s/g, "");
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      textArea.remove();
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch (err) {
      console.error('Failed to copy');
      textArea.remove();
    }
  };

  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  // Totals
  const todayTotal = transactions.reduce((s, t) => s + t.amount, 0);
  const cashTotal  = transactions.filter(t => t.method === "cash").reduce((s, t) => s + t.amount, 0);
  const expectedCash = OPENING_CASH + cashTotal;

  // Payment breakdown per method
  const breakdown = PAYMENT_METHODS.map(pm => {
    const txns = transactions.filter(t => t.method === pm.key);
    return { ...pm, count: txns.length, total: txns.reduce((s, t) => s + t.amount, 0) };
  }).filter(pm => pm.count > 0);

  // Pagination
  const totalPages = Math.ceil(transactions.length / itemsPerPage);
  const paginated  = transactions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const methodMeta = (key) => PAYMENT_METHODS.find(p => p.key === key) || PAYMENT_METHODS[0];

  return (
    <div style={{ fontFamily: "'Inter',sans-serif", animation: "fadeIn 0.5s ease-out" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');

        @keyframes fadeIn  { from { opacity:0; transform:translateY(8px);  } to { opacity:1; transform:translateY(0); } }
        @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }

        .dr-card {
          background: white;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }

        .txn-table { width:100%; border-collapse:collapse; }
        .txn-table thead tr { background:#f8fafc; }
        .txn-table th {
          padding: 0.875rem 1.25rem;
          text-align: left;
          font-size: 0.6875rem;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.07em;
          border-bottom: 1px solid #e2e8f0;
          white-space: nowrap;
        }
        .txn-table td {
          padding: 1rem 1.25rem;
          font-size: 0.9375rem;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
        }
        .txn-table tbody tr:last-child td { border-bottom: none; }
        .txn-table tbody tr { transition: background 0.15s; }
        .txn-table tbody tr:hover { background: #f8fafc; }

        .method-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.3rem 0.75rem;
          border-radius: 100px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          white-space: nowrap;
        }

        .breakdown-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1.25rem;
          border-radius: 12px;
          transition: background 0.15s;
        }
        .breakdown-row:hover { background: #f8fafc; }

        .ibt {
          width: 32px; height: 32px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: white;
          display: inline-flex; align-items: center; justify-content: center;
          cursor: pointer;
          transition: all 0.15s;
          color: #64748b;
        }
        .ibt:hover  { background: #f1f5f9; color: #334155; border-color: #cbd5e1; }
        .ibt:disabled { opacity: .35; cursor: not-allowed; }

        .pg-num {
          width: 32px; height: 32px;
          border-radius: 8px; border: none;
          cursor: pointer;
          font-weight: 600; font-size: 0.875rem;
          transition: all 0.15s;
          font-family: 'Inter', sans-serif;
        }

        .summary-box {
          border-radius: 16px;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }

        .divider { height: 1px; background: #f1f5f9; margin: 0.25rem 0; }
      `}</style>

      {/* ── Header ── */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "2.25rem", fontWeight: 800, background: "linear-gradient(135deg,#1D4771,#54B6C3)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", letterSpacing: "-0.02em", marginBottom: "0.375rem" }}>
          Drawer
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#64748b", fontSize: "0.9375rem" }}>
          <Clock size={16} style={{ color: "#54B6C3" }} />
          {dateStr}
        </div>
      </div>

      {/* ── Top summary strip ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {[
          { label: "Total Transactions", value: transactions.length, icon: Receipt,      iconColor: "#1D4771", bg: "rgba(29,71,113,0.08)" },
          { label: "Today's Revenue",    value: `${todayTotal.toLocaleString()} Birr`, icon: TrendingUp, iconColor: "#10b981", bg: "rgba(16,185,129,0.08)" },
          { label: "Cash Collected",     value: `${cashTotal.toLocaleString()} Birr`,  icon: Banknote,   iconColor: "#f59e0b", bg: "rgba(245,158,11,0.08)" },
          { label: "Expected in Drawer", value: `${expectedCash.toLocaleString()} Birr`, icon: Wallet,  iconColor: "#54B6C3", bg: "rgba(84,182,195,0.08)" },
        ].map(({ label, value, icon: Icon, iconColor, bg }, i) => (
          <div key={label} className="dr-card" style={{ padding: "1.5rem", display: "flex", alignItems: "center", gap: "1rem", animation: `slideUp 0.5s ease-out ${i * 0.07}s backwards` }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon size={22} style={{ color: iconColor }} />
            </div>
            <div>
              <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.3rem" }}>{label}</p>
              <p style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, fontSize: "1.375rem", color: "#0f172a", lineHeight: 1.2 }}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main content: left column + right column ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "1.5rem", alignItems: "start" }}>

        {/* ── Left column: transactions table + payment accounts ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

        {/* ── Transactions Table ── */}
        <div className="dr-card" style={{ animation: "slideUp 0.5s ease-out 0.28s backwards" }}>
          <div style={{ padding: "1.5rem 1.5rem 1.25rem", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, fontSize: "1.125rem", color: "#0f172a", marginBottom: "0.2rem" }}>
                Today's Transactions
              </h2>
              <p style={{ fontSize: "0.8125rem", color: "#94a3b8" }}>{transactions.length} payments recorded</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", padding: "0.375rem 0.875rem", background: "#f0fdf4", borderRadius: "100px" }}>
              <CheckCircle size={14} style={{ color: "#10b981" }} />
              <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#10b981" }}>Live</span>
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table className="txn-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Order ID</th>
                  <th>Payment Method</th>
                  <th style={{ textAlign: "right" }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(txn => {
                  const m = methodMeta(txn.method);
                  const Icon = m.icon;
                  return (
                    <tr key={txn.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <div style={{ width: 30, height: 30, borderRadius: 8, background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <Clock size={14} style={{ color: "#94a3b8" }} />
                          </div>
                          <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 600, color: "#334155" }}>{txn.time}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, color: "#0f172a" }}>{txn.orderId}</span>
                      </td>
                      <td>
                        <span className="method-pill" style={{ background: m.bg, color: m.color }}>
                          <Icon size={12} />
                          {m.label}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, color: "#10b981", fontSize: "1rem" }}>
                          {txn.amount.toLocaleString()}
                          <span style={{ fontWeight: 500, fontSize: "0.8rem", color: "#94a3b8", marginLeft: "0.25rem" }}>Birr</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 1.5rem", borderTop: "1px solid #f1f5f9" }}>
            <p style={{ fontSize: "0.8125rem", color: "#94a3b8" }}>
              Showing <strong style={{ color: "#334155" }}>{Math.min((currentPage-1)*itemsPerPage+1, transactions.length)}</strong>–<strong style={{ color: "#334155" }}>{Math.min(currentPage*itemsPerPage, transactions.length)}</strong> of <strong style={{ color: "#334155" }}>{transactions.length}</strong>
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
              <button onClick={() => setCurrentPage(p => p-1)} disabled={currentPage===1} className="ibt">
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i+1).map(page => (
                <button key={page} onClick={() => setCurrentPage(page)} className="pg-num"
                  style={{ background: currentPage===page ? "linear-gradient(135deg,#1D4771,#54B6C3)" : "transparent", color: currentPage===page ? "white" : "#64748b" }}>
                  {page}
                </button>
              ))}
              <button onClick={() => setCurrentPage(p => p+1)} disabled={currentPage===totalPages} className="ibt">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* ── Payment Accounts ── */}
        <div className="dr-card" style={{ animation: "slideUp 0.5s ease-out 0.35s backwards", overflow: "hidden" }}>
            <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #f1f5f9" }}>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, fontSize: "1.125rem", color: "#0f172a", marginBottom: "0.2rem" }}>
                Payment Accounts
              </h2>
              <p style={{ fontSize: "0.8125rem", color: "#94a3b8" }}>Show customers where to send payments</p>
            </div>
            <div style={{ padding: "0.875rem" }}>
              {PAYMENT_ACCOUNTS.map((acct) => {
                const Icon = acct.icon;
                const isCopied = copiedKey === acct.method;
                return (
                  <div key={acct.method} style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.875rem 0.625rem", borderBottom: "1px solid #f1f5f9" }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: acct.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={17} style={{ color: acct.color }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: "0.75rem", fontWeight: 700, color: acct.color, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>{acct.label}</p>
                      <p style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, color: "#0f172a", fontSize: "0.9375rem", letterSpacing: "0.03em" }}>{acct.value}</p>
                      <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "0.125rem" }}>{acct.name}</p>
                    </div>
                    <button
                      onClick={() => handleCopy(acct.value, acct.method)}
                      style={{ flexShrink: 0, padding: "0.4rem 0.75rem", borderRadius: 8, border: `1.5px solid ${isCopied ? acct.color : "#e2e8f0"}`, background: isCopied ? acct.bg : "white", color: isCopied ? acct.color : "#94a3b8", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.3rem", transition: "all 0.2s", whiteSpace: "nowrap" }}
                    >
                      <Copy size={12} />
                      {isCopied ? "Copied!" : "Copy"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>{/* end left column */}

        {/* ── Right column: breakdown + cash summary ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

          {/* Payment Breakdown */}
          <div className="dr-card" style={{ animation: "slideUp 0.5s ease-out 0.35s backwards" }}>
            <div style={{ padding: "1.5rem 1.5rem 1rem", borderBottom: "1px solid #f1f5f9" }}>
              <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, fontSize: "1.125rem", color: "#0f172a", marginBottom: "0.2rem" }}>
                Payment Breakdown
              </h2>
              <p style={{ fontSize: "0.8125rem", color: "#94a3b8" }}>By payment method</p>
            </div>

            <div style={{ padding: "0.75rem" }}>
              {/* Column headers */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: "0.5rem", padding: "0.5rem 0.5rem 0.25rem", marginBottom: "0.25rem" }}>
                <span style={{ fontSize: "0.6875rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>Method</span>
                <span style={{ fontSize: "0.6875rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "center", minWidth: "36px" }}>Txns</span>
                <span style={{ fontSize: "0.6875rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em", textAlign: "right", minWidth: "80px" }}>Total</span>
              </div>

              {breakdown.map(pm => {
                const Icon = pm.icon;
                return (
                  <div key={pm.key} className="breakdown-row" style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: "0.5rem", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: pm.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Icon size={16} style={{ color: pm.color }} />
                      </div>
                      <span style={{ fontWeight: 600, color: "#334155", fontSize: "0.9375rem" }}>{pm.label}</span>
                    </div>
                    <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, color: "#64748b", textAlign: "center", minWidth: "36px", fontSize: "0.9375rem" }}>
                      {pm.count}
                    </span>
                    <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, color: pm.color, textAlign: "right", minWidth: "80px", fontSize: "0.9375rem" }}>
                      {pm.total.toLocaleString()}
                    </span>
                  </div>
                );
              })}

              {/* Total row */}
              <div style={{ marginTop: "0.5rem", padding: "0.875rem 0.5rem 0.5rem", borderTop: "2px solid #e2e8f0", display: "grid", gridTemplateColumns: "1fr auto auto", gap: "0.5rem", alignItems: "center" }}>
                <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, color: "#0f172a", fontSize: "0.9375rem" }}>Total</span>
                <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, color: "#0f172a", textAlign: "center", minWidth: "36px" }}>
                  {transactions.length}
                </span>
                <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, color: "#0f172a", textAlign: "right", minWidth: "80px" }}>
                  {todayTotal.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Cash Summary */}
          <div className="dr-card" style={{ animation: "slideUp 0.5s ease-out 0.42s backwards", overflow: "hidden" }}>
            {/* Header bar */}
            <div style={{ padding: "1.25rem 1.5rem", background: "linear-gradient(135deg,#1D4771,#0f3355)", display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(84,182,195,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Wallet size={20} style={{ color: "#54B6C3" }} />
              </div>
              <div>
                <p style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 700, color: "white", fontSize: "1rem" }}>Cash Summary</p>
                <p style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.55)" }}>End of day estimate</p>
              </div>
            </div>

            <div style={{ padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "0" }}>
              {[
                { label: "Opening Balance", value: OPENING_CASH, color: "#475569", bold: false },
                { label: "Cash Collected",  value: `+ ${cashTotal.toLocaleString()}`,   color: "#10b981", bold: false },
              ].map(({ label, value, color, bold }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 0", borderBottom: "1px dashed #e2e8f0" }}>
                  <span style={{ color: "#64748b", fontSize: "0.9375rem" }}>{label}</span>
                  <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: bold ? 800 : 600, color, fontSize: "0.9375rem" }}>
                    {typeof value === "number" ? `${value.toLocaleString()} Birr` : `${value} Birr`}
                  </span>
                </div>
              ))}

              {/* Expected total */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.125rem 1.25rem", marginTop: "0.75rem", background: "linear-gradient(135deg,rgba(29,71,113,0.06),rgba(84,182,195,0.06))", borderRadius: "14px", border: "1.5px solid rgba(84,182,195,0.25)" }}>
                <div>
                  <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#1D4771", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.2rem" }}>Expected in Drawer</p>
                  <p style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Opening + cash collected</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "#1D4771", lineHeight: 1.1 }}>
                    {expectedCash.toLocaleString()}
                  </p>
                  <p style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>Birr</p>
                </div>
              </div>

              {/* Today's total revenue */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.125rem 1.25rem", marginTop: "0.75rem", background: "linear-gradient(135deg,rgba(16,185,129,0.06),rgba(16,185,129,0.03))", borderRadius: "14px", border: "1.5px solid rgba(16,185,129,0.2)" }}>
                <div>
                  <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#059669", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.2rem" }}>Today's Total Revenue</p>
                  <p style={{ fontSize: "0.75rem", color: "#94a3b8" }}>All payment methods</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "#10b981", lineHeight: 1.1 }}>
                    {todayTotal.toLocaleString()}
                  </p>
                  <p style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>Birr</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}