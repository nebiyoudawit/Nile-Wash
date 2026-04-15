import { useState, useRef } from "react";
import {
  X, Search, Phone, Hash, CheckCircle, Clock, Waves,
  Package, User, CreditCard, Printer, ArrowLeft,
  AlertTriangle, Banknote, Building2, Timer, ChevronRight,
  RotateCcw, BadgeCheck
} from "lucide-react";

// ── Mock order data ────────────────────────────────────────
const MOCK_ORDERS = [
  {
    id: "LS-007", customerId: "C001", customerName: "Abebe Kebede",
    customerPhone: "+251 911 234 567", status: "ready",
    items: [
      { itemLabel: "Shirt", serviceLabel: "Wash & Fold", qty: 3, unitPrice: 35, lineTotal: 105 },
      { itemLabel: "Trouser", serviceLabel: "Dry Clean", qty: 2, unitPrice: 68, lineTotal: 136 },
    ],
    subtotal: 241, total: 241, paidNow: 61, balanceDue: 180,
    payMethod: "half", serviceType: "regular", createdDate: "Feb 10, 2026", pickupDate: "Feb 17, 2026",
  },
  {
    id: "LS-003", customerId: "C002", customerName: "Tigist Alemayehu",
    customerPhone: "+251 922 345 678", status: "washing",
    items: [{ itemLabel: "Dress", serviceLabel: "Dry Clean", qty: 2, unitPrice: 120, lineTotal: 240 }],
    subtotal: 240, total: 240, paidNow: 0, balanceDue: 240,
    payMethod: "later", serviceType: "regular", createdDate: "Feb 12, 2026", pickupDate: "Feb 18, 2026",
  },
  {
    id: "LS-004", customerId: "C003", customerName: "Dawit Haile",
    customerPhone: "+251 933 456 789", status: "new",
    items: [{ itemLabel: "Suit", serviceLabel: "Dry Clean", qty: 1, unitPrice: 180, lineTotal: 180 }],
    subtotal: 180, total: 180, paidNow: 180, balanceDue: 0,
    payMethod: "cash", serviceType: "regular", createdDate: "Feb 16, 2026", pickupDate: "Feb 19, 2026",
  },
  {
    id: "LS-009", customerId: "C005", customerName: "Yonas Tesfaye",
    customerPhone: "+251 955 678 901", status: "ready",
    items: [
      { itemLabel: "Blanket", serviceLabel: "Wash & Fold", qty: 2, unitPrice: 150, lineTotal: 300 },
      { itemLabel: "Curtain", serviceLabel: "Wash & Iron", qty: 2, unitPrice: 156, lineTotal: 312 },
    ],
    subtotal: 612, total: 918, paidNow: 458, balanceDue: 460,
    payMethod: "half", serviceType: "express", createdDate: "Feb 17, 2026", pickupDate: "Feb 17, 2026",
  },
  {
    id: "LS-011", customerId: "C007", customerName: "Biruk Tadesse",
    customerPhone: "+251 977 890 123", status: "ready",
    items: [{ itemLabel: "Jacket", serviceLabel: "Dry Clean", qty: 1, unitPrice: 135, lineTotal: 135 }],
    subtotal: 135, total: 135, paidNow: 135, balanceDue: 0,
    payMethod: "cash", serviceType: "regular", createdDate: "Feb 13, 2026", pickupDate: "Feb 17, 2026",
  },
  {
    id: "LS-014", customerId: "C009", customerName: "Kedir Hussain",
    customerPhone: "+251 999 012 345", status: "washing",
    items: [{ itemLabel: "Bed Sheet", serviceLabel: "Wash & Fold", qty: 2, unitPrice: 100, lineTotal: 200 }],
    subtotal: 200, total: 200, paidNow: 50, balanceDue: 150,
    payMethod: "half", serviceType: "regular", createdDate: "Feb 14, 2026", pickupDate: "Feb 18, 2026",
  },
];

const BANKS = ["CBE Birr", "Telebirr", "Awash Bank", "Dashen Bank", "Abyssinia Bank"];

// ── Status helpers ─────────────────────────────────────────
const STATUS_META = {
  ready:     { label: "Ready",    color: "#065f46", bg: "#d1fae5", border: "#6ee7b7", Icon: CheckCircle },
  washing:   { label: "Washing",  color: "#92400e", bg: "#fef3c7", border: "#fcd34d", Icon: Waves },
  new:       { label: "Received", color: "#1e40af", bg: "#dbeafe", border: "#93c5fd", Icon: Package },
  delivered: { label: "Delivered",color: "#475569", bg: "#f1f5f9", border: "#cbd5e1", Icon: BadgeCheck },
  canceled:  { label: "Canceled", color: "#991b1b", bg: "#fee2e2", border: "#fca5a5", Icon: X },
};

const sm = (s) => STATUS_META[s] || STATUS_META.new;

// ── Print Receipt with Signature ──────────────────────────
function PickupReceipt({ order, onClose }) {
  const ref = useRef();

  const handlePrint = () => {
    const win = window.open("", "_blank");
    win.document.write(`
      <!DOCTYPE html><html><head>
        <title>Pickup Receipt – ${order.id}</title>
        <style>
          *{margin:0;padding:0;box-sizing:border-box}
          body{font-family:'Courier New',monospace;width:320px;margin:0 auto;padding:16px;font-size:12.5px;color:#000}
          .c{text-align:center}.b{font-weight:bold}
          .d{border-top:1px dashed #000;margin:9px 0}
          .r{display:flex;justify-content:space-between;margin:3px 0}
          .sig-box{border:1px solid #000;height:64px;margin:6px 0;display:flex;align-items:flex-end;padding:4px;font-size:10px;color:#555}
          .stamp{border:3px double #000;padding:5px 14px;display:inline-block;letter-spacing:2px;font-size:13px;font-weight:bold}
          @media print{body{width:100%}}
        </style>
      </head><body>${ref.current.innerHTML}</body></html>
    `);
    win.document.close(); win.focus(); win.print(); win.close();
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" });
  const timeStr = now.toLocaleTimeString("en-US", { hour:"2-digit", minute:"2-digit" });

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:3000, padding:"1rem", backdropFilter:"blur(6px)" }}>
      <style>{`@keyframes ppIn{from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)}}`}</style>
      <div style={{ background:"white", borderRadius:"20px", width:"100%", maxWidth:"500px", animation:"ppIn 0.22s ease-out", overflow:"hidden", boxShadow:"0 32px 80px rgba(0,0,0,0.3)" }}>
        <div style={{ padding:"1.125rem 1.5rem", background:"#0f172a", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"0.625rem" }}>
            <Printer size={17} color="#54B6C3" />
            <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"white", fontSize:"1rem" }}>Pickup Receipt</span>
          </div>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:8, border:"none", background:"rgba(255,255,255,0.1)", color:"white", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <X size={15} />
          </button>
        </div>

        <div style={{ padding:"1.25rem", background:"#f1f5f9", display:"flex", justifyContent:"center", maxHeight:"70vh", overflowY:"auto" }}>
          <div ref={ref} style={{ background:"white", width:"300px", padding:"18px 16px", fontFamily:"'Courier New',monospace", fontSize:"12.5px", boxShadow:"0 2px 12px rgba(0,0,0,0.1)", lineHeight:"1.55" }}>
            {/* Header */}
            <div style={{ textAlign:"center", marginBottom:"10px" }}>
              <div style={{ fontSize:"21px", fontWeight:"bold", letterSpacing:"3px", marginBottom:"2px" }}>NILE WASH</div>
              <div style={{ fontSize:"11px", color:"#555" }}>Laundry & Dry Cleaning</div>
              <div style={{ fontSize:"11px", color:"#555" }}>Bole, Addis Ababa · +251 911 000 000</div>
            </div>
            <div style={{ textAlign:"center", marginBottom:"8px" }}>
              <div style={{ border:"3px double #000", padding:"4px 12px", display:"inline-block", letterSpacing:"2px", fontSize:"12px", fontWeight:"bold" }}>PICKUP RECEIPT</div>
            </div>
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />

            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span style={{ fontWeight:"bold" }}>Order ID:</span><span>{order.id}</span></div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Pickup Date:</span><span>{dateStr}</span></div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Time:</span><span>{timeStr}</span></div>

            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ fontWeight:"bold", marginBottom:"3px" }}>Customer:</div>
            <div style={{ marginBottom:"2px" }}>{order.customerName}</div>
            <div style={{ fontSize:"11px", color:"#444" }}>{order.customerPhone}</div>

            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ fontWeight:"bold", marginBottom:"5px" }}>Items Collected:</div>
            {order.items.map((item, i) => (
              <div key={i} style={{ marginBottom:"5px" }}>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontWeight:"bold" }}>{item.itemLabel}</span>
                  <span>{item.lineTotal} Birr</span>
                </div>
                <div style={{ fontSize:"11px", color:"#555" }}>{item.serviceLabel} × {item.qty}</div>
              </div>
            ))}

            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ display:"flex", justifyContent:"space-between", fontWeight:"bold", fontSize:"14px" }}>
              <span>ORDER TOTAL:</span><span>{order.total} Birr</span>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:"3px" }}>
              <span>Previously Paid:</span><span>{order.paidNow} Birr</span>
            </div>
            {order.finalPayment > 0 && (
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:"3px" }}>
                <span>Paid at Pickup:</span><span>{order.finalPayment} Birr</span>
              </div>
            )}
            <div style={{ display:"flex", justifyContent:"space-between", fontWeight:"bold", color: order.finalBalanceDue > 0 ? "#c00" : "#000", marginTop:"3px" }}>
              <span>Balance Due:</span><span>{order.finalBalanceDue} Birr</span>
            </div>

            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ textAlign:"center", fontSize:"11px", color:"#555" }}>Thank you for choosing Nile Wash!<br/>See you next time 🙏</div>
          </div>
        </div>

        <div style={{ padding:"1rem 1.5rem", display:"flex", justifyContent:"flex-end", gap:"0.625rem", borderTop:"1px solid #e2e8f0" }}>
          <button onClick={onClose} style={{ padding:"0.625rem 1rem", borderRadius:"10px", border:"2px solid #e2e8f0", background:"white", color:"#64748b", fontWeight:600, cursor:"pointer", fontFamily:"'Inter',sans-serif" }}>Close</button>
          <button onClick={handlePrint} style={{ padding:"0.625rem 1.25rem", borderRadius:"10px", border:"none", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
            <Printer size={15} /> Print
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main PickupModal ───────────────────────────────────────
export function PickupModal({ isOpen, onClose }) {
  const [screen, setScreen]         = useState("search"); // search | main | done
  const [query, setQuery]           = useState("");
  const [queryType, setQueryType]   = useState("phone"); // phone | id
  const [results, setResults]       = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Payment for balance due
  const [payMethod, setPayMethod]   = useState("");
  const [cashReceived, setCashReceived] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const [bankAmount, setBankAmount] = useState("");

  // Print
  const [showReceipt, setShowReceipt] = useState(false);

  const resetAll = () => {
    setScreen("search"); setQuery(""); setResults(null);
    setSelectedOrder(null); setPayMethod(""); setCashReceived("");
    setSelectedBank(""); setBankAmount(""); setShowReceipt(false);
  };

  if (!isOpen) return null;

  // ── Search logic ─────────────────────────────────────────
  const handleSearch = () => {
    const q = query.trim();
    if (!q) return;

    if (queryType === "id") {
      const found = MOCK_ORDERS.find(o => o.id.toLowerCase() === q.toLowerCase());
      setResults(found ? [found] : []);
    } else {
      const found = MOCK_ORDERS.filter(o =>
        o.customerPhone.replace(/\s/g, "").includes(q.replace(/\s/g, "")) ||
        o.customerName.toLowerCase().includes(q.toLowerCase())
      );
      // Sort: ready first
      found.sort((a, b) => {
        const rank = { ready: 0, washing: 1, new: 2, delivered: 3, canceled: 4 };
        return (rank[a.status] ?? 5) - (rank[b.status] ?? 5);
      });
      setResults(found);
    }
  };

  const handleSelectOrder = (order) => {
    setSelectedOrder(order);
    setScreen("main");
  };

  // ── Payment derived values ────────────────────────────────
  const balanceDue = selectedOrder?.balanceDue ?? 0;
  const finalPayment = (() => {
    if (payMethod === "cash")  return Math.min(balanceDue, Number(cashReceived) || 0);
    if (payMethod === "bank")  return Math.min(balanceDue, Number(bankAmount) || 0);
    if (!payMethod)            return 0;
    return 0;
  })();
  const cashChange = payMethod === "cash" && cashReceived ? Math.max(0, Number(cashReceived) - balanceDue) : 0;
  const finalBalanceDue = Math.max(0, balanceDue - finalPayment);

  // Block complete if there's a balance due but no payment has been entered/confirmed
  const paymentSatisfied = (() => {
    if (balanceDue === 0) return true;
    if (payMethod === "cash")  return Number(cashReceived) >= balanceDue;
    if (payMethod === "bank")  return Number(bankAmount) > 0;
    return false;
  })();
  const canComplete = !!selectedOrder && paymentSatisfied;

  const handleComplete = () => setScreen("done");

  // ── Style helpers ─────────────────────────────────────────
  const fi  = { width:"100%", padding:"0.6875rem 0.875rem", border:"1.5px solid #e2e8f0", borderRadius:"10px", fontSize:"0.9375rem", fontFamily:"'Inter',sans-serif", background:"white", outline:"none", transition:"border-color 0.2s, box-shadow 0.2s", boxSizing:"border-box" };
  const lbl = { display:"block", fontSize:"0.8125rem", fontWeight:600, color:"#475569", marginBottom:"0.375rem" };
  const secHead = (icon, text) => (
    <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1rem" }}>
      <div style={{ width:26, height:26, borderRadius:7, background:"linear-gradient(135deg,#1D4771,#54B6C3)", display:"flex", alignItems:"center", justifyContent:"center" }}>{icon}</div>
      <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"0.8125rem", color:"#0f172a", textTransform:"uppercase", letterSpacing:"0.07em" }}>{text}</span>
    </div>
  );

  return (
    <>
      <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:"1rem", backdropFilter:"blur(6px)" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
          @keyframes modIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
          @keyframes fadeSlide{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:translateX(0)}}
          .pfi:focus{border-color:#54B6C3!important;box-shadow:0 0 0 3px rgba(84,182,195,0.12)!important}
          .psel{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 0.75rem center;padding-right:2.25rem!important}
          .order-card{border:2px solid #e2e8f0;border-radius:14px;padding:1rem 1.125rem;cursor:pointer;transition:all 0.18s;background:white;display:flex;align-items:center;gap:0.875rem}
          .order-card:hover{border-color:#1D4771;transform:translateY(-1px);box-shadow:0 4px 16px rgba(29,71,113,0.12)}
          .order-card.ready{border-color:#6ee7b7;background:linear-gradient(135deg,rgba(209,250,229,0.3),rgba(255,255,255,1))}
          .order-card.ready:hover{border-color:#10b981;box-shadow:0 4px 16px rgba(16,185,129,0.18)}
          .ppay{border:2px solid #e2e8f0;border-radius:12px;padding:0.875rem;cursor:pointer;transition:all 0.15s;text-align:center;flex:1;background:white}
          .ppay:hover{border-color:#94a3b8}
          .ppay.on{border-color:#1D4771;background:rgba(29,71,113,0.05)}
        `}</style>

        <div style={{ background:"#f8fafc", borderRadius:"24px", width:"100%", maxWidth: screen==="search" ? "640px" : "780px", maxHeight:"92vh", display:"flex", flexDirection:"column", animation:"modIn 0.28s ease-out", overflow:"hidden", boxShadow:"0 24px 64px rgba(0,0,0,0.2)", transition:"max-width 0.3s ease" }}>

          {/* Header */}
          <div style={{ padding:"1.375rem 2rem", background:"linear-gradient(135deg,#1D4771,#0f3355)", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
            <div style={{ display:"flex", alignItems:"center", gap:"0.875rem" }}>
              {screen === "main" && (
                <button onClick={() => { setScreen("search"); setSelectedOrder(null); setPayMethod(""); setCashReceived(""); setBankAmount(""); }} style={{ width:32, height:32, borderRadius:8, border:"none", background:"rgba(255,255,255,0.12)", color:"white", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", marginRight:"0.25rem" }}>
                  <ArrowLeft size={16} />
                </button>
              )}
              <div style={{ width:38, height:38, borderRadius:11, background:"rgba(84,182,195,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Package size={19} color="#54B6C3" />
              </div>
              <div>
                <h2 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:"1.1875rem", color:"white" }}>
                  {screen === "search" ? "Schedule Pickup" : screen === "done" ? "Pickup Complete" : `Pickup — ${selectedOrder?.id}`}
                </h2>
                <p style={{ fontSize:"0.8125rem", color:"rgba(255,255,255,0.45)", marginTop:"0.1rem" }}>
                  {screen === "search" ? "Search by phone or order ID" : screen === "done" ? "Order marked as delivered" : `${selectedOrder?.customerName}`}
                </p>
              </div>
            </div>
            <button onClick={onClose} style={{ width:34, height:34, borderRadius:9, border:"none", background:"rgba(255,255,255,0.1)", color:"white", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}
              onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.2)"}
              onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.1)"}>
              <X size={17} />
            </button>
          </div>

          {/* ══ SEARCH SCREEN ══════════════════════════════════ */}
          {screen === "search" && (
            <div style={{ flex:1, overflowY:"auto", padding:"1.75rem 2rem", animation:"fadeSlide 0.22s ease-out" }}>

              {/* Toggle: phone vs order ID */}
              <div style={{ display:"flex", gap:"0.5rem", marginBottom:"1.25rem", background:"#e2e8f0", borderRadius:"12px", padding:"0.25rem" }}>
                {[{ v:"phone", icon:<Phone size={14}/>, label:"Phone / Name" }, { v:"id", icon:<Hash size={14}/>, label:"Order ID" }].map(opt => (
                  <button key={opt.v} onClick={() => { setQueryType(opt.v); setQuery(""); setResults(null); }}
                    style={{ flex:1, padding:"0.625rem 0.875rem", borderRadius:"9px", border:"none", background:queryType===opt.v?"white":"transparent", color:queryType===opt.v?"#1D4771":"#64748b", fontWeight:600, fontSize:"0.875rem", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"0.375rem", boxShadow:queryType===opt.v?"0 1px 4px rgba(0,0,0,0.08)":"none", transition:"all 0.15s", fontFamily:"'Inter',sans-serif" }}>
                    {opt.icon}{opt.label}
                  </button>
                ))}
              </div>

              {/* Search input */}
              <div style={{ display:"flex", gap:"0.75rem", marginBottom:"1.5rem" }}>
                <div style={{ flex:1, position:"relative" }}>
                  {queryType === "phone"
                    ? <Phone size={16} style={{ position:"absolute", left:"0.875rem", top:"50%", transform:"translateY(-50%)", color:"#94a3b8", pointerEvents:"none" }} />
                    : <Hash  size={16} style={{ position:"absolute", left:"0.875rem", top:"50%", transform:"translateY(-50%)", color:"#94a3b8", pointerEvents:"none" }} />
                  }
                  <input className="pfi" style={{ ...fi, paddingLeft:"2.5rem" }}
                    placeholder={queryType === "phone" ? "+251 9XX XXX XXX or name…" : "e.g. LS-007"}
                    value={query} onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => e.key==="Enter" && handleSearch()} />
                </div>
                <button onClick={handleSearch} style={{ padding:"0 1.375rem", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", border:"none", borderRadius:"10px", fontWeight:600, fontSize:"0.9375rem", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Inter',sans-serif", whiteSpace:"nowrap" }}>
                  <Search size={16} /> Search
                </button>
              </div>

              {/* Results */}
              {results === null && (
                <div style={{ textAlign:"center", padding:"3rem 1rem", color:"#94a3b8" }}>
                  <Package size={44} style={{ margin:"0 auto 1rem", opacity:0.25, display:"block" }} />
                  <p style={{ fontSize:"0.9375rem" }}>Enter a phone number, name, or order ID to search</p>
                </div>
              )}

              {results !== null && results.length === 0 && (
                <div style={{ textAlign:"center", padding:"2rem 1rem" }}>
                  <AlertTriangle size={38} style={{ margin:"0 auto 0.875rem", color:"#f59e0b", display:"block" }} />
                  <p style={{ fontWeight:700, color:"#0f172a", marginBottom:"0.375rem" }}>No orders found</p>
                  <p style={{ color:"#94a3b8", fontSize:"0.875rem" }}>Try a different phone number or order ID</p>
                </div>
              )}

              {results !== null && results.length > 0 && (
                <div style={{ display:"flex", flexDirection:"column", gap:"0.75rem" }}>
                  {results.map(order => {
                    const s = sm(order.status);
                    const SIcon = s.Icon;
                    const isReady = order.status === "ready";
                    return (
                      <div key={order.id}
                        className={`order-card${isReady?" ready":""}`}
                        onClick={() => handleSelectOrder(order)}>

                        {/* Status icon */}
                        <div style={{ width:46, height:46, borderRadius:13, background:s.bg, border:`1.5px solid ${s.border}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                          <SIcon size={20} style={{ color:s.color }} />
                        </div>

                        {/* Info */}
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"0.25rem" }}>
                            <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#0f172a", fontSize:"1rem" }}>{order.id}</span>
                            <span style={{ padding:"0.2rem 0.625rem", borderRadius:"100px", fontSize:"0.6875rem", fontWeight:700, background:s.bg, color:s.color, textTransform:"uppercase", letterSpacing:"0.05em" }}>{s.label}</span>
                            {isReady && <span style={{ padding:"0.2rem 0.625rem", borderRadius:"100px", fontSize:"0.6875rem", fontWeight:700, background:"#1D4771", color:"white", textTransform:"uppercase", letterSpacing:"0.05em" }}>PICKUP NOW</span>}
                          </div>
                          <p style={{ color:"#475569", fontSize:"0.9375rem", marginBottom:"0.125rem" }}>{order.customerName} · {order.customerPhone}</p>
                          <p style={{ color:"#94a3b8", fontSize:"0.8125rem" }}>{order.items.length} items · {order.total.toLocaleString()} Birr{order.balanceDue>0?` · Owes ${order.balanceDue} Birr`:""}</p>
                        </div>

                        <ChevronRight size={18} style={{ color:"#94a3b8", flexShrink:0 }} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ══ MAIN PICKUP SCREEN ═════════════════════════════ */}
          {screen === "main" && selectedOrder && (
            <div style={{ flex:1, overflowY:"auto", padding:"1.5rem 2rem", display:"flex", flexDirection:"column", gap:"1.125rem", animation:"fadeSlide 0.22s ease-out" }}>

              {/* Customer + Order info */}
              <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0" }}>
                {secHead(<User size={13} color="white" />, "Customer & Order")}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.875rem" }}>
                  {[
                    { label:"Customer",    value:selectedOrder.customerName },
                    { label:"Phone",       value:selectedOrder.customerPhone },
                    { label:"Order ID",    value:selectedOrder.id },
                    { label:"Created",     value:selectedOrder.createdDate },
                    { label:"Expected Pickup", value:selectedOrder.pickupDate },
                    { label:"Service Type", value:selectedOrder.serviceType === "express" ? "⚡ Express" : "Regular" },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"0.2rem" }}>{label}</p>
                      <p style={{ fontWeight:600, color:"#0f172a", fontSize:"0.9375rem" }}>{value}</p>
                    </div>
                  ))}
                </div>

                {/* Status badge */}
                <div style={{ marginTop:"1rem", paddingTop:"1rem", borderTop:"1px solid #f1f5f9" }}>
                  {(() => { const s = sm(selectedOrder.status); const SIcon = s.Icon; return (
                    <div style={{ display:"inline-flex", alignItems:"center", gap:"0.5rem", padding:"0.5rem 1rem", borderRadius:"10px", background:s.bg, border:`1.5px solid ${s.border}` }}>
                      <SIcon size={16} style={{ color:s.color }} />
                      <span style={{ fontWeight:700, color:s.color, fontSize:"0.9375rem" }}>Status: {s.label}</span>
                      {selectedOrder.status !== "ready" && <span style={{ fontSize:"0.8125rem", color:s.color, opacity:0.8 }}>· Not yet ready for pickup</span>}
                    </div>
                  );})()}
                </div>
              </div>

              {/* Items checklist */}
              <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0" }}>
                {secHead(<Package size={13} color="white" />, "Items to Hand Over")}
                <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem" }}>
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} style={{ display:"flex", alignItems:"center", gap:"0.875rem", padding:"0.875rem 1rem", background:"#f8fafc", borderRadius:"10px", border:"1px solid #f1f5f9" }}>
                      <div style={{ width:28, height:28, borderRadius:7, background:"linear-gradient(135deg,#1D4771,#54B6C3)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                        <CheckCircle size={14} color="white" />
                      </div>
                      <div style={{ flex:1 }}>
                        <p style={{ fontWeight:700, color:"#0f172a", fontSize:"0.9375rem" }}>{item.itemLabel} <span style={{ fontWeight:400, color:"#64748b" }}>× {item.qty}</span></p>
                        <p style={{ fontSize:"0.8125rem", color:"#94a3b8" }}>{item.serviceLabel}</p>
                      </div>
                      <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#10b981", fontSize:"0.9375rem" }}>{item.lineTotal} Birr</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment summary */}
              <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0" }}>
                {secHead(<CreditCard size={13} color="white" />, "Payment")}

                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0.75rem", marginBottom: balanceDue > 0 ? "1.125rem" : "0" }}>
                  {[
                    { label:"Order Total",    value:`${selectedOrder.total.toLocaleString()} Birr`, color:"#0f172a" },
                    { label:"Already Paid",   value:`${selectedOrder.paidNow.toLocaleString()} Birr`, color:"#10b981" },
                    { label:"Balance Due",    value:balanceDue > 0 ? `${balanceDue.toLocaleString()} Birr` : "Paid ✓", color:balanceDue>0?"#dc2626":"#10b981" },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ padding:"0.875rem", background:"#f8fafc", borderRadius:"10px", border:"1px solid #f1f5f9" }}>
                      <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"0.3rem" }}>{label}</p>
                      <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, color, fontSize:"1.125rem" }}>{value}</p>
                    </div>
                  ))}
                </div>

                {/* Collect remaining payment if due */}
                {balanceDue > 0 && (
                  <div>
                    <p style={{ fontSize:"0.8125rem", fontWeight:700, color:"#334155", marginBottom:"0.625rem" }}>Collect remaining payment:</p>
                    <div style={{ display:"flex", gap:"0.625rem", marginBottom:"0.875rem" }}>
                      {[
                        { v:"cash", label:"Cash", icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/></svg> },
                        { v:"bank", label:"Bank",  icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7"/><path d="M5 9v10a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1V9"/></svg> },
                      ].map(opt => (
                        <div key={opt.v} className={`ppay${payMethod===opt.v?" on":""}`} onClick={()=>setPayMethod(opt.v)} style={{ border:`2px solid ${payMethod===opt.v?"#1D4771":"#e2e8f0"}`, borderRadius:"12px", padding:"0.875rem", cursor:"pointer", transition:"all 0.15s", textAlign:"center", flex:1, background:payMethod===opt.v?"rgba(29,71,113,0.05)":"white" }}>
                          <div style={{ display:"flex", justifyContent:"center", marginBottom:"0.375rem", color:payMethod===opt.v?"#1D4771":"#64748b" }}>{opt.icon}</div>
                          <p style={{ fontWeight:700, color:payMethod===opt.v?"#1D4771":"#475569", fontSize:"0.875rem", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{opt.label}</p>
                        </div>
                      ))}
                    </div>

                    {payMethod === "cash" && (
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.75rem", padding:"1rem", background:"#f8fafc", borderRadius:"12px" }}>
                        <div>
                          <label style={lbl}>Cash Received</label>
                          <input className="pfi" style={fi} type="number" placeholder="0" value={cashReceived} onChange={e=>setCashReceived(e.target.value)} />
                        </div>
                        <div>
                          <label style={lbl}>Change to Give</label>
                          <div style={{ ...fi, background:cashChange>0?"#f0fdf4":"#f8fafc", color:cashChange>0?"#16a34a":"#94a3b8", fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"1.0625rem", display:"flex", alignItems:"center", border:`1.5px solid ${cashChange>0?"#86efac":"#e2e8f0"}` }}>
                            {cashReceived?`${cashChange.toLocaleString()} Birr`:"—"}
                          </div>
                        </div>
                      </div>
                    )}

                    {payMethod === "bank" && (
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.75rem", padding:"1rem", background:"#f8fafc", borderRadius:"12px" }}>
                        <div>
                          <label style={lbl}>Bank / Service</label>
                          <select className="pfi psel" style={fi} value={selectedBank} onChange={e=>setSelectedBank(e.target.value)}>
                            <option value="">Choose bank…</option>
                            {BANKS.map(b=><option key={b} value={b}>{b}</option>)}
                          </select>
                        </div>
                        <div>
                          <label style={lbl}>Amount Paid</label>
                          <input className="pfi" style={fi} type="number" placeholder="0" value={bankAmount} onChange={e=>setBankAmount(e.target.value)} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Receipt info note */}
              <div style={{ padding:"0.875rem 1.125rem", background:"rgba(84,182,195,0.08)", borderRadius:"12px", border:"1px solid rgba(84,182,195,0.25)", display:"flex", alignItems:"center", gap:"0.625rem" }}>
                <Printer size={16} style={{ color:"#54B6C3", flexShrink:0 }} />
                <p style={{ fontSize:"0.875rem", color:"#334155" }}>A final receipt will be printed when the pickup is completed.</p>
              </div>
            </div>
          )}

          {/* ══ DONE SCREEN ════════════════════════════════════ */}
          {screen === "done" && selectedOrder && (
            <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:"2.5rem 2rem", animation:"fadeSlide 0.22s ease-out" }}>
              <div style={{ textAlign:"center", maxWidth:"380px" }}>
                <div style={{ width:76, height:76, borderRadius:"50%", background:"linear-gradient(135deg,#10b981,#059669)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 1.5rem", boxShadow:"0 8px 24px rgba(16,185,129,0.3)" }}>
                  <CheckCircle size={38} color="white" />
                </div>
                <h3 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:"1.5rem", color:"#0f172a", marginBottom:"0.5rem" }}>Pickup Complete!</h3>
                <p style={{ color:"#64748b", marginBottom:"0.25rem" }}>Order <strong style={{ color:"#1D4771" }}>{selectedOrder.id}</strong> handed to</p>
                <p style={{ fontWeight:700, color:"#0f172a", fontSize:"1.125rem", marginBottom:"0.25rem" }}>{selectedOrder.customerName}</p>
                {finalBalanceDue > 0 && (
                  <div style={{ display:"inline-flex", alignItems:"center", gap:"0.375rem", padding:"0.375rem 0.875rem", background:"#fef2f2", borderRadius:"100px", marginBottom:"0.5rem" }}>
                    <span style={{ fontSize:"0.8125rem", fontWeight:700, color:"#dc2626" }}>Still owes: {finalBalanceDue.toLocaleString()} Birr</span>
                  </div>
                )}
                {finalBalanceDue === 0 && (
                  <div style={{ display:"inline-flex", alignItems:"center", gap:"0.375rem", padding:"0.375rem 0.875rem", background:"#f0fdf4", borderRadius:"100px", marginBottom:"0.5rem" }}>
                    <span style={{ fontSize:"0.8125rem", fontWeight:700, color:"#16a34a" }}>Fully Paid ✓</span>
                  </div>
                )}
                <p style={{ color:"#94a3b8", fontSize:"0.875rem", marginBottom:"2rem" }}>Status updated to Delivered</p>
                <div style={{ display:"flex", gap:"0.75rem", justifyContent:"center" }}>
                  <button onClick={() => setShowReceipt(true)} style={{ padding:"0.75rem 1.25rem", borderRadius:"12px", border:"none", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
                    <Printer size={16} /> Print Receipt
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div style={{ padding:"1.125rem 2rem", background:"white", borderTop:"1px solid #e2e8f0", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
            <button onClick={onClose} style={{ padding:"0.6875rem 1.125rem", borderRadius:"11px", border:"2px solid #e2e8f0", background:"white", color:"#64748b", fontWeight:600, fontSize:"0.9375rem", cursor:"pointer", fontFamily:"'Inter',sans-serif" }}>
              Cancel
            </button>

            {screen === "search" && (
              <div style={{ color:"#94a3b8", fontSize:"0.8125rem" }}>Select an order to continue</div>
            )}

            {screen === "main" && (
              <div style={{ display:"flex", alignItems:"center", gap:"0.875rem" }}>
                {!canComplete && balanceDue > 0 && (
                  <p style={{ fontSize:"0.8125rem", color:"#dc2626", fontWeight:600 }}>
                    ⚠️ Collect {balanceDue.toLocaleString()} Birr before completing
                  </p>
                )}
                <button onClick={handleComplete} disabled={!canComplete}
                  style={{ padding:"0.6875rem 1.5rem", borderRadius:"11px", border:"none", background:canComplete?"linear-gradient(135deg,#10b981,#059669)":"#e2e8f0", color:canComplete?"white":"#94a3b8", fontWeight:700, fontSize:"0.9375rem", cursor:canComplete?"pointer":"not-allowed", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
                  <CheckCircle size={16} /> Complete Pickup
                </button>
              </div>
            )}

            {screen === "done" && (
              <button onClick={resetAll} style={{ padding:"0.6875rem 1.25rem", borderRadius:"11px", border:"none", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", fontWeight:700, fontSize:"0.9375rem", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
                <RotateCcw size={15} /> Search New
              </button>
            )}
          </div>
        </div>
      </div>

      {showReceipt && selectedOrder && (
        <PickupReceipt
          order={{ ...selectedOrder, finalPayment, finalBalanceDue }}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </>
  );
}