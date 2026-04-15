import { useState, useEffect, useRef } from "react";
import {
  X, Search, User, Phone, Plus, Trash2, ShoppingBag,
  Calendar, CheckCircle, Printer, Package, AlertCircle,
  UserCheck, Wallet, Timer
} from "lucide-react";

// ── Static data ────────────────────────────────────────────
const EXISTING_CUSTOMERS = [
  { id: "C001", name: "Abebe Kebede",     phone: "+251 911 234 567" },
  { id: "C002", name: "Tigist Alemayehu", phone: "+251 922 345 678" },
  { id: "C003", name: "Dawit Haile",      phone: "+251 933 456 789" },
  { id: "C005", name: "Yonas Tesfaye",    phone: "+251 955 678 901" },
  { id: "C007", name: "Biruk Tadesse",    phone: "+251 977 890 123" },
];
const ITEMS = [
  { id: "shirt",    label: "Shirt",     price: 35  },
  { id: "trouser",  label: "Trouser",   price: 45  },
  { id: "suit",     label: "Suit",      price: 120 },
  { id: "dress",    label: "Dress",     price: 80  },
  { id: "jacket",   label: "Jacket",    price: 90  },
  { id: "blanket",  label: "Blanket",   price: 150 },
  { id: "bedsheet", label: "Bed Sheet", price: 100 },
  { id: "curtain",  label: "Curtain",   price: 130 },
  { id: "towel",    label: "Towel",     price: 30  },
  { id: "sweater",  label: "Sweater",   price: 55  },
];
const SERVICES = [
  { id: "wash",      label: "Wash & Fold", multiplier: 1.0 },
  { id: "dryclean",  label: "Dry Clean",   multiplier: 1.5 },
  { id: "iron",      label: "Iron Only",   multiplier: 0.6 },
  { id: "wash_iron", label: "Wash & Iron", multiplier: 1.2 },
];
const BANKS = ["CBE Birr", "Telebirr", "Awash Bank", "Dashen Bank", "Abyssinia Bank"];
const generateOrderId = () => `LS-${String(Math.floor(Math.random() * 900) + 100)}`;

// ── Payment methods config ─────────────────────────────────
const PAY_METHODS = [
  {
    v: "cash", label: "Cash",
    icon: (active) => (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={active ? "#1D4771" : "#64748b"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="6" width="20" height="12" rx="2"/>
        <circle cx="12" cy="12" r="3"/>
        <path d="M6 12h.01M18 12h.01"/>
      </svg>
    ),
  },
  {
    v: "bank", label: "Bank Transfer",
    icon: (active) => (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={active ? "#1D4771" : "#64748b"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7"/>
        <path d="M5 9v10a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1V9"/>
        <line x1="9" y1="9" x2="9" y2="9.01"/>
        <line x1="15" y1="9" x2="15" y2="9.01"/>
      </svg>
    ),
  },
  {
    v: "half", label: "Pay Half",
    icon: (active) => (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={active ? "#1D4771" : "#64748b"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="6" width="20" height="12" rx="2"/>
        <line x1="12" y1="6" x2="12" y2="18" strokeDasharray="2 2"/>
        <circle cx="7" cy="12" r="2"/>
        <path d="M15 10h3M15 14h3"/>
      </svg>
    ),
  },
  {
    v: "later", label: "Pay Later",
    icon: (active) => (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={active ? "#1D4771" : "#64748b"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9"/>
        <polyline points="12 7 12 12 15 15"/>
        <path d="M16 19l2 2 4-4" strokeWidth="2"/>
      </svg>
    ),
  },
];

// ── Print Preview (Customer Receipt + Laundry Tags) ────────
function PrintPreview({ order, onClose }) {
  const receiptRef = useRef();

  // ── Customer receipt ──────────────────────────────────────
  const handlePrintReceipt = () => {
    const win = window.open("", "_blank");
    if (!win) { alert("Allow popups and try again."); return; }
    win.document.write(`<!DOCTYPE html><html><head><title>Receipt – ${order.orderId}</title>
      <style>
        *{margin:0;padding:0;box-sizing:border-box}
        body{font-family:'Courier New',monospace;width:320px;margin:0 auto;padding:16px;font-size:13px;color:#000}
        .r{display:flex;justify-content:space-between;margin:3px 0}
        .b{font-weight:bold} .c{text-align:center}
        .d{border-top:1px dashed #000;margin:9px 0}
        .stamp{border:2px solid #000;display:inline-block;padding:3px 12px;font-size:12px;letter-spacing:2px;font-weight:bold}
        @media print{body{width:100%}}
      </style>
    </head><body>${receiptRef.current.innerHTML}</body></html>`);
    win.document.close(); win.focus();
    setTimeout(() => { win.print(); win.close(); }, 250);
  };

  // ── Laundry tags — one small tag per individual item ──────
  const handlePrintTags = () => {
    const win = window.open("", "_blank");
    if (!win) { alert("Allow popups and try again."); return; }

    // Expand lines: shirt×3 → 3 separate tags numbered 1/3, 2/3, 3/3
    const tags = [];
    order.lines.forEach(line => {
      for (let i = 1; i <= line.qty; i++) {
        tags.push(`
          <div class="tag">
            <div class="tag-top">
              <span class="tid">${order.orderId}</span>
              <span class="tnum">${i}/${line.qty}</span>
            </div>
            <div class="titem">${line.itemLabel}</div>
            <div class="tsvc">${line.serviceLabel}</div>
            <div class="tcust">${order.customerName}</div>
          </div>
        `);
      }
    });

    win.document.write(`<!DOCTYPE html><html><head><title>Tags – ${order.orderId}</title>
      <style>
        *{margin:0;padding:0;box-sizing:border-box}
        body{font-family:'Courier New',monospace;padding:6px;background:#fff}
        .page{display:flex;flex-wrap:wrap;gap:5px}
        .tag{
          width:62mm;
          border:1.5px solid #000;
          border-radius:3px;
          padding:5px 7px;
          page-break-inside:avoid;
        }
        .tag-top{display:flex;justify-content:space-between;align-items:center;border-bottom:1px dashed #000;padding-bottom:3px;margin-bottom:3px}
        .tid{font-size:11px;font-weight:bold;letter-spacing:1px}
        .tnum{font-size:10px;color:#555;background:#f0f0f0;padding:1px 4px;border-radius:2px}
        .titem{font-size:14px;font-weight:bold;margin-bottom:1px}
        .tsvc{font-size:10px;color:#333;margin-bottom:2px}
        .tcust{font-size:10px;color:#666;border-top:1px dashed #ccc;padding-top:2px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        @media print{body{padding:0}.page{gap:3px}}
      </style>
    </head><body><div class="page">${tags.join("")}</div></body></html>`);
    win.document.close(); win.focus();
    setTimeout(() => { win.print(); win.close(); }, 250);
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" });
  const timeStr = now.toLocaleTimeString("en-US", { hour:"2-digit", minute:"2-digit" });

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:2000, padding:"1rem", backdropFilter:"blur(6px)" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&family=Inter:wght@400;500;600&display=swap');
        @keyframes ppIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
      <div style={{ background:"white", borderRadius:"20px", width:"100%", maxWidth:"560px", boxShadow:"0 32px 80px rgba(0,0,0,0.3)", animation:"ppIn 0.25s ease-out", overflow:"hidden" }}>

        {/* Header */}
        <div style={{ padding:"1.25rem 1.5rem", background:"#0f172a", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"0.625rem" }}>
            <Printer size={18} color="#54B6C3" />
            <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"white", fontSize:"1rem" }}>Print Preview</span>
          </div>
          <button onClick={onClose} style={{ width:32, height:32, borderRadius:8, border:"none", background:"rgba(255,255,255,0.1)", color:"white", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <X size={16} />
          </button>
        </div>

        {/* Tag preview strip */}
        <div style={{ padding:"0.875rem 1.5rem", background:"#1e293b", borderBottom:"1px solid #334155" }}>
          <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#54B6C3", textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:"0.625rem" }}>
            🏷️ Laundry Tags — {order.lines.reduce((s, l) => s + l.qty, 0)} total pieces
          </p>
          <div style={{ display:"flex", flexWrap:"wrap", gap:"0.5rem" }}>
            {order.lines.map((line, li) =>
              Array.from({ length: line.qty }, (_, i) => (
                <div key={`${li}-${i}`} style={{ background:"white", border:"1.5px solid #334155", borderRadius:"4px", padding:"5px 8px", minWidth:"90px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", borderBottom:"1px dashed #cbd5e1", paddingBottom:"3px", marginBottom:"3px" }}>
                    <span style={{ fontFamily:"'Courier New',monospace", fontWeight:"bold", fontSize:"11px", color:"#1D4771" }}>{order.orderId}</span>
                    <span style={{ fontFamily:"'Courier New',monospace", fontSize:"10px", color:"#64748b" }}>{i+1}/{line.qty}</span>
                  </div>
                  <div style={{ fontFamily:"'Courier New',monospace", fontWeight:"bold", fontSize:"13px", color:"#0f172a" }}>{line.itemLabel}</div>
                  <div style={{ fontFamily:"'Courier New',monospace", fontSize:"10px", color:"#475569" }}>{line.serviceLabel}</div>
                  <div style={{ fontFamily:"'Courier New',monospace", fontSize:"9px", color:"#94a3b8", borderTop:"1px dashed #e2e8f0", paddingTop:"2px", marginTop:"2px" }}>{order.customerName}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Receipt preview */}
        <div style={{ padding:"1.25rem 1.5rem", background:"#f1f5f9", display:"flex", justifyContent:"center", maxHeight:"42vh", overflowY:"auto" }}>
          <div ref={receiptRef} style={{ background:"white", width:"290px", padding:"18px 16px", fontFamily:"'Courier New',monospace", fontSize:"12.5px", boxShadow:"0 2px 12px rgba(0,0,0,0.1)", lineHeight:"1.55" }}>
            <div style={{ textAlign:"center", marginBottom:"10px" }}>
              <div style={{ fontSize:"21px", fontWeight:"bold", letterSpacing:"3px", marginBottom:"2px" }}>NILE WASH</div>
              <div style={{ fontSize:"11px", color:"#666" }}>Laundry & Dry Cleaning</div>
              <div style={{ fontSize:"11px", color:"#666" }}>Bole, Addis Ababa · +251 911 000 000</div>
            </div>
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span style={{ fontWeight:"bold" }}>Order ID:</span><span>{order.orderId}</span></div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Date:</span><span>{dateStr}</span></div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Time:</span><span>{timeStr}</span></div>
            {order.pickupDate && <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Pickup:</span><span>{order.pickupDate}</span></div>}
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ fontWeight:"bold", marginBottom:"2px" }}>Customer:</div>
            <div style={{ marginBottom:"2px" }}>{order.customerName}</div>
            {order.customerPhone && <div style={{ fontSize:"11px", color:"#444", marginBottom:"2px" }}>{order.customerPhone}</div>}
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ fontWeight:"bold", marginBottom:"5px" }}>Items:</div>
            {order.lines.map((line, i) => (
              <div key={i} style={{ marginBottom:"5px" }}>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontWeight:"bold" }}>{line.itemLabel}</span>
                  <span>{line.lineTotal} Birr</span>
                </div>
                <div style={{ fontSize:"11px", color:"#555" }}>{line.serviceLabel} × {line.qty} @ {line.unitPrice} Birr</div>
              </div>
            ))}
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Subtotal:</span><span>{order.subtotal} Birr</span></div>
            {order.serviceType === "express" && <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Express (×1.5):</span><span>+{order.total - order.subtotal} Birr</span></div>}
            <div style={{ display:"flex", justifyContent:"space-between", fontWeight:"bold", fontSize:"14px", marginTop:"4px" }}><span>TOTAL:</span><span>{order.total} Birr</span></div>
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ fontWeight:"bold", marginBottom:"3px" }}>Payment:</div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"2px" }}><span>Method:</span><span>{order.payMethod === "cash" ? "Cash" : order.payMethod === "bank" ? `Bank (${order.selectedBank})` : order.payMethod === "half" ? "Pay Half" : "Pay Later"}</span></div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"2px" }}><span>Paid Now:</span><span style={{ fontWeight:"bold" }}>{order.paidNow} Birr</span></div>
            {order.balanceDue > 0 && <div style={{ display:"flex", justifyContent:"space-between", color:"#c00", fontWeight:"bold" }}><span>Balance Due:</span><span>{order.balanceDue} Birr</span></div>}
            {order.change > 0 && <div style={{ display:"flex", justifyContent:"space-between" }}><span>Change:</span><span>{order.change} Birr</span></div>}
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ textAlign:"center" }}>
              <div style={{ border:"2px solid #000", display:"inline-block", padding:"3px 12px", fontSize:"11px", letterSpacing:"2px", fontWeight:"bold" }}>
                {order.balanceDue > 0 ? "BALANCE DUE" : "PAID IN FULL"}
              </div>
            </div>
            <div style={{ textAlign:"center", fontSize:"11px", color:"#666", marginTop:"9px" }}>Thank you for choosing Nile Wash!<br/>Please keep this receipt for pickup.</div>
          </div>
        </div>

        {/* Footer — two distinct print actions */}
        <div style={{ padding:"1rem 1.5rem", display:"flex", justifyContent:"space-between", alignItems:"center", borderTop:"1px solid #e2e8f0", background:"white" }}>
          <button onClick={handlePrintTags}
            style={{ padding:"0.625rem 1.125rem", borderRadius:"10px", border:"2px solid #e2e8f0", background:"white", color:"#475569", fontWeight:600, fontSize:"0.875rem", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Inter',sans-serif" }}>
            🏷️ Print Laundry Tags
          </button>
          <div style={{ display:"flex", gap:"0.625rem" }}>
            <button onClick={onClose} style={{ padding:"0.625rem 1rem", borderRadius:"10px", border:"2px solid #e2e8f0", background:"white", color:"#64748b", fontWeight:600, cursor:"pointer", fontFamily:"'Inter',sans-serif" }}>
              Close
            </button>
            <button onClick={handlePrintReceipt}
              style={{ padding:"0.625rem 1.25rem", borderRadius:"10px", border:"none", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
              <Printer size={15} /> Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Modal ─────────────────────────────────────────────
export function NewOrderModal({ isOpen, onClose, onOrderCreated }) {
  const [phoneSearch, setPhoneSearch]           = useState("");
  const [searchResult, setSearchResult]         = useState(null);
  const [searchDone, setSearchDone]             = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [newName, setNewName]                   = useState("");
  const [newPhone, setNewPhone]                 = useState("");

  const [selectedItem, setSelectedItem]         = useState("");
  const [selectedService, setSelectedService]   = useState("");
  const [quantity, setQuantity]                 = useState(1);
  const [orderLines, setOrderLines]             = useState([]);

  const [serviceType, setServiceType]           = useState("regular");
  const [pickupDate, setPickupDate]             = useState("");

  const [payMethod, setPayMethod]               = useState("");
  const [amountReceived, setAmountReceived]     = useState("");
  const [selectedBank, setSelectedBank]         = useState("");
  const [bankAmount, setBankAmount]             = useState("");
  const [halfCustomAmount, setHalfCustomAmount] = useState("");

  const [orderId]    = useState(generateOrderId);
  const [created, setCreated]       = useState(false);
  const [showPrint, setShowPrint]   = useState(false);
  const [printOrder, setPrintOrder] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setPhoneSearch(""); setSearchResult(null); setSearchDone(false);
      setSelectedCustomer(null); setNewName(""); setNewPhone("");
      setSelectedItem(""); setSelectedService(""); setQuantity(1);
      setOrderLines([]); setServiceType("regular"); setPickupDate("");
      setPayMethod(""); setAmountReceived(""); setSelectedBank("");
      setBankAmount(""); setHalfCustomAmount(""); setCreated(false);
      setShowPrint(false); setPrintOrder(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const itemData    = ITEMS.find(i => i.id === selectedItem);
  const serviceData = SERVICES.find(s => s.id === selectedService);
  const unitPrice   = itemData && serviceData ? Math.round(itemData.price * serviceData.multiplier) : null;
  const subtotal    = orderLines.reduce((s, l) => s + l.lineTotal, 0);
  const total       = Math.round(subtotal * (serviceType === "express" ? 1.5 : 1));
  const halfAmount  = Math.ceil(total / 2);
  const paidNow = (() => {
    if (payMethod === "cash")  return Math.min(total, Number(amountReceived) || 0);
    if (payMethod === "bank")  return Math.min(total, Number(bankAmount) || 0);
    if (payMethod === "half")  return halfCustomAmount ? Math.min(total, Number(halfCustomAmount)) : halfAmount;
    if (payMethod === "later") return 0;
    return 0;
  })();
  const balanceDue    = Math.max(0, total - paidNow);
  const change        = payMethod === "cash" && amountReceived ? Math.max(0, Number(amountReceived) - total) : 0;
  const customerName  = selectedCustomer ? selectedCustomer.name  : newName;
  const customerPhone = selectedCustomer ? selectedCustomer.phone : newPhone;
  const canCreate     = customerName && orderLines.length > 0 && payMethod;

  const handleSearch = () => {
    const q = phoneSearch.replace(/\s/g, "");
    if (!q) return;
    const found = EXISTING_CUSTOMERS.find(c => c.phone.replace(/\s/g, "").includes(q));
    setSearchResult(found || null);
    setSearchDone(true);
  };

  const handleAddLine = () => {
    if (!itemData || !serviceData || quantity < 1) return;
    const idx = orderLines.findIndex(l => l.itemId === selectedItem && l.serviceId === selectedService);
    if (idx >= 0) {
      const u = [...orderLines];
      u[idx] = { ...u[idx], qty: u[idx].qty + quantity, lineTotal: (u[idx].qty + quantity) * unitPrice };
      setOrderLines(u);
    } else {
      setOrderLines([...orderLines, { id: Date.now(), itemId: selectedItem, serviceId: selectedService, itemLabel: itemData.label, serviceLabel: serviceData.label, qty: quantity, unitPrice, lineTotal: quantity * unitPrice }]);
    }
    setSelectedItem(""); setSelectedService(""); setQuantity(1);
  };

  const buildPrintOrder = () => ({
    orderId, customerName, customerPhone, lines: orderLines,
    subtotal, total, serviceType, pickupDate, payMethod,
    selectedBank, paidNow, balanceDue, change,
  });

  const handleCreate = () => {
    if (!canCreate) return;
    setPrintOrder(buildPrintOrder());
    setCreated(true);
    onOrderCreated?.({ id: orderId, customer: customerName, phone: customerPhone, items: orderLines.length, total, status: "new", pickupDate, payMethod, paidNow, balanceDue });
  };

  const handlePrintDirect = () => {
    if (!canCreate) return;
    setPrintOrder(buildPrintOrder());
    setShowPrint(true);
  };

  const fi  = { width:"100%", padding:"0.6875rem 0.875rem", border:"1.5px solid #e2e8f0", borderRadius:"10px", fontSize:"0.9375rem", fontFamily:"'Inter',sans-serif", background:"white", outline:"none", transition:"border-color 0.2s, box-shadow 0.2s", boxSizing:"border-box" };
  const lbl = { display:"block", fontSize:"0.8125rem", fontWeight:600, color:"#475569", marginBottom:"0.375rem" };
  const secHead = (icon, text) => (
    <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1.125rem" }}>
      <div style={{ width:28, height:28, borderRadius:8, background:"linear-gradient(135deg,#1D4771,#54B6C3)", display:"flex", alignItems:"center", justifyContent:"center" }}>{icon}</div>
      <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"0.875rem", color:"#0f172a", textTransform:"uppercase", letterSpacing:"0.06em" }}>{text}</span>
    </div>
  );

  // ── Success screen ─────────────────────────────────────────
  if (created) return (
    <>
      <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:"1rem", backdropFilter:"blur(6px)" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&family=Inter:wght@400;500;600&display=swap'); @keyframes popIn{from{opacity:0;transform:scale(0.9)}to{opacity:1;transform:scale(1)}}`}</style>
        <div style={{ background:"white", borderRadius:"24px", padding:"2.5rem 2.25rem", maxWidth:"420px", width:"100%", textAlign:"center", animation:"popIn 0.3s ease-out", boxShadow:"0 24px 64px rgba(0,0,0,0.2)" }}>
          <div style={{ width:68, height:68, borderRadius:"50%", background:"linear-gradient(135deg,#1D4771,#54B6C3)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 1.375rem" }}>
            <CheckCircle size={34} color="white" />
          </div>
          <h2 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:"1.5rem", color:"#0f172a", marginBottom:"0.5rem" }}>Order Created!</h2>
          <p style={{ color:"#64748b", marginBottom:"0.25rem" }}>Order <strong style={{ color:"#1D4771" }}>{orderId}</strong></p>
          <p style={{ fontWeight:700, color:"#0f172a", fontSize:"1.125rem", marginBottom:"0.125rem" }}>{customerName}</p>
          <p style={{ color:"#94a3b8", fontSize:"0.875rem", marginBottom:"0.75rem" }}>{total.toLocaleString()} Birr · {orderLines.length} items</p>
          {balanceDue > 0 && (
            <div style={{ display:"inline-flex", alignItems:"center", padding:"0.375rem 0.875rem", background:"#fef2f2", borderRadius:"100px", marginBottom:"0.75rem" }}>
              <span style={{ fontSize:"0.8125rem", fontWeight:700, color:"#dc2626" }}>Balance due: {balanceDue.toLocaleString()} Birr</span>
            </div>
          )}
          <div style={{ height:"1px", background:"#f1f5f9", margin:"1.125rem 0" }} />
          <div style={{ display:"flex", gap:"0.75rem" }}>
            <button onClick={onClose} style={{ flex:1, padding:"0.75rem", borderRadius:"12px", border:"2px solid #e2e8f0", background:"white", color:"#64748b", fontWeight:600, cursor:"pointer", fontFamily:"'Inter',sans-serif", fontSize:"0.9375rem" }}>Close</button>
            <button onClick={() => setShowPrint(true)} style={{ flex:1, padding:"0.75rem", borderRadius:"12px", border:"none", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem", fontFamily:"'Inter',sans-serif", fontSize:"0.9375rem" }}>
              <Printer size={16} /> Print
            </button>
          </div>
        </div>
      </div>
      {showPrint && printOrder && <PrintPreview order={printOrder} onClose={() => setShowPrint(false)} />}
    </>
  );

  // ── Main modal ─────────────────────────────────────────────
  return (
    <>
      <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:"1rem", backdropFilter:"blur(6px)" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&family=Inter:wght@400;500;600&display=swap');
          @keyframes modalIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
          .nfi:focus{border-color:#54B6C3!important;box-shadow:0 0 0 3px rgba(84,182,195,0.12)!important}
          .nsel{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 0.75rem center;padding-right:2.25rem!important}
          .nrow:hover{background:#f8fafc}
          .nadd{background:linear-gradient(135deg,#1D4771,#54B6C3);color:white;border:none;border-radius:10px;padding:0.6875rem 1.125rem;font-weight:600;font-size:0.9375rem;cursor:pointer;display:flex;align-items:center;gap:0.375rem;white-space:nowrap;transition:all 0.2s;font-family:'Inter',sans-serif}
          .nadd:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 4px 12px rgba(29,71,113,0.3)}
          .nadd:disabled{opacity:0.4;cursor:not-allowed;transform:none}
          .stype{flex:1;padding:0.75rem;border-radius:10px;border:2px solid #e2e8f0;background:white;color:#64748b;font-weight:600;font-size:0.875rem;cursor:pointer;transition:all 0.15s;font-family:'Inter',sans-serif}
          .stype.on{border-color:#1D4771;background:rgba(29,71,113,0.05);color:#1D4771}
          .npay{border:2px solid #e2e8f0;border-radius:14px;padding:1rem 0.75rem;cursor:pointer;transition:all 0.15s;text-align:center;background:white;flex:1}
          .npay:hover{border-color:#94a3b8;transform:translateY(-1px)}
          .npay.on{border-color:#1D4771;background:rgba(29,71,113,0.05)}
        `}</style>

        <div style={{ background:"#f8fafc", borderRadius:"24px", width:"100%", maxWidth:"880px", maxHeight:"92vh", display:"flex", flexDirection:"column", animation:"modalIn 0.28s ease-out", overflow:"hidden", boxShadow:"0 24px 64px rgba(0,0,0,0.2)" }}>

          {/* Header */}
          <div style={{ padding:"1.375rem 2rem", background:"linear-gradient(135deg,#1D4771,#0f3355)", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
            <div style={{ display:"flex", alignItems:"center", gap:"0.875rem" }}>
              <div style={{ width:40, height:40, borderRadius:12, background:"rgba(84,182,195,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Package size={20} color="#54B6C3" />
              </div>
              <div>
                <h2 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:"1.25rem", color:"white" }}>New Order</h2>
                <p style={{ fontSize:"0.8125rem", color:"rgba(255,255,255,0.45)", marginTop:"0.125rem" }}>ID: {orderId}</p>
              </div>
            </div>
            <button onClick={onClose} style={{ width:36, height:36, borderRadius:10, border:"none", background:"rgba(255,255,255,0.1)", color:"white", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}
              onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.2)"}
              onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.1)"}>
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div style={{ overflowY:"auto", flex:1, padding:"1.5rem 2rem", display:"flex", flexDirection:"column", gap:"1.125rem" }}>

            {/* 1 — Customer */}
            <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0" }}>
              {secHead(<User size={14} color="white" />, "Customer")}
              <div style={{ display:"flex", gap:"0.75rem", marginBottom:"0.875rem" }}>
                <div style={{ flex:1 }}>
                  <label style={lbl}>Search by phone</label>
                  <div style={{ position:"relative" }}>
                    <Phone size={15} style={{ position:"absolute", left:"0.875rem", top:"50%", transform:"translateY(-50%)", color:"#94a3b8", pointerEvents:"none" }} />
                    <input className="nfi" style={{ ...fi, paddingLeft:"2.5rem" }} placeholder="+251 9XX XXX XXX"
                      value={phoneSearch} onChange={e => { setPhoneSearch(e.target.value); setSearchDone(false); setSearchResult(null); if (selectedCustomer) setSelectedCustomer(null); }}
                      onKeyDown={e => e.key==="Enter" && handleSearch()} />
                  </div>
                </div>
                <div style={{ display:"flex", alignItems:"flex-end" }}>
                  <button onClick={handleSearch} style={{ padding:"0.6875rem 1.125rem", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", border:"none", borderRadius:"10px", fontWeight:600, fontSize:"0.9375rem", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.375rem", fontFamily:"'Inter',sans-serif" }}>
                    <Search size={15} /> Search
                  </button>
                </div>
              </div>
              {searchDone && (
                <div style={{ marginBottom:"0.875rem" }}>
                  {searchResult ? (
                    <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", padding:"0.875rem 1rem", background:selectedCustomer?"#f0fdf4":"#fffbeb", borderRadius:"10px", border:`1.5px solid ${selectedCustomer?"#86efac":"#fde68a"}` }}>
                      <UserCheck size={18} style={{ color:selectedCustomer?"#16a34a":"#d97706", flexShrink:0 }} />
                      <div style={{ flex:1 }}>
                        <p style={{ fontWeight:700, color:selectedCustomer?"#15803d":"#92400e", fontSize:"0.9375rem" }}>{searchResult.name}</p>
                        <p style={{ fontSize:"0.8125rem", color:selectedCustomer?"#16a34a":"#b45309" }}>{searchResult.phone}{selectedCustomer?" · Selected ✓":""}</p>
                      </div>
                      {!selectedCustomer
                        ? <button onClick={()=>setSelectedCustomer(searchResult)} style={{ padding:"0.4rem 1rem", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", border:"none", borderRadius:8, fontWeight:600, fontSize:"0.8125rem", cursor:"pointer", fontFamily:"'Inter',sans-serif" }}>Select</button>
                        : <button onClick={()=>{ setSelectedCustomer(null); setSearchDone(false); setPhoneSearch(""); }} style={{ fontSize:"0.8125rem", color:"#64748b", background:"none", border:"none", cursor:"pointer", fontWeight:600 }}>Change</button>
                      }
                    </div>
                  ) : (
                    <div style={{ padding:"0.75rem 1rem", background:"#fef2f2", borderRadius:"10px", border:"1.5px solid #fecaca", display:"flex", alignItems:"center", gap:"0.5rem" }}>
                      <AlertCircle size={15} style={{ color:"#dc2626", flexShrink:0 }} />
                      <p style={{ fontSize:"0.875rem", color:"#991b1b" }}>No customer found — fill in details below.</p>
                    </div>
                  )}
                </div>
              )}
              {!selectedCustomer && (
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.75rem" }}>
                  <div><label style={lbl}>Full Name <span style={{ color:"#ef4444" }}>*</span></label><input className="nfi" style={fi} placeholder="Customer name" value={newName} onChange={e=>setNewName(e.target.value)} /></div>
                  <div><label style={lbl}>Phone <span style={{ color:"#ef4444" }}>*</span></label><input className="nfi" style={fi} placeholder="+251 9XX XXX XXX" value={newPhone} onChange={e=>setNewPhone(e.target.value)} /></div>
                </div>
              )}
            </div>

            {/* 2 — Add Items */}
            <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0" }}>
              {secHead(<ShoppingBag size={14} color="white" />, "Add Items")}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 80px auto", gap:"0.75rem", alignItems:"flex-end" }}>
                <div><label style={lbl}>Item</label>
                  <select className="nfi nsel" style={fi} value={selectedItem} onChange={e=>setSelectedItem(e.target.value)}>
                    <option value="">Select item…</option>{ITEMS.map(i=><option key={i.id} value={i.id}>{i.label}</option>)}
                  </select>
                </div>
                <div><label style={lbl}>Service</label>
                  <select className="nfi nsel" style={fi} value={selectedService} onChange={e=>setSelectedService(e.target.value)}>
                    <option value="">Select service…</option>{SERVICES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </div>
                <div><label style={lbl}>Qty</label><input className="nfi" style={{ ...fi, textAlign:"center" }} type="number" min="1" value={quantity} onChange={e=>setQuantity(Math.max(1,Number(e.target.value)))} /></div>
                <button className="nadd" onClick={handleAddLine} disabled={!selectedItem||!selectedService}><Plus size={15} /> Add</button>
              </div>
              {unitPrice !== null && (
                <div style={{ marginTop:"0.75rem", padding:"0.5rem 0.875rem", background:"rgba(84,182,195,0.08)", borderRadius:"8px", border:"1px solid rgba(84,182,195,0.2)" }}>
                  <p style={{ fontSize:"0.875rem", color:"#0f172a" }}>Unit price: <strong style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", color:"#1D4771" }}>{unitPrice} Birr</strong>{quantity>1&&<span style={{ color:"#64748b" }}> × {quantity} = <strong style={{ color:"#1D4771" }}>{unitPrice*quantity} Birr</strong></span>}</p>
                </div>
              )}
            </div>

            {/* 3 — Order Summary */}
            {orderLines.length > 0 && (
              <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0" }}>
                {secHead(<Package size={14} color="white" />, "Current Order")}
                <div style={{ border:"1px solid #f1f5f9", borderRadius:"12px", overflow:"hidden", marginBottom:"1.125rem" }}>
                  <div style={{ display:"grid", gridTemplateColumns:"1.2fr 1fr 50px 70px 80px 32px", padding:"0.625rem 1rem", background:"#f8fafc", borderBottom:"1px solid #e2e8f0", gap:"0.5rem" }}>
                    {["Item","Service","Qty","Unit","Total",""].map(h=><span key={h} style={{ fontSize:"0.6875rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em" }}>{h}</span>)}
                  </div>
                  {orderLines.map(line=>(
                    <div key={line.id} className="nrow" style={{ display:"grid", gridTemplateColumns:"1.2fr 1fr 50px 70px 80px 32px", padding:"0.875rem 1rem", borderBottom:"1px solid #f1f5f9", alignItems:"center", gap:"0.5rem", transition:"background 0.15s" }}>
                      <span style={{ fontWeight:600, color:"#0f172a", fontSize:"0.9375rem" }}>{line.itemLabel}</span>
                      <span style={{ color:"#64748b", fontSize:"0.875rem" }}>{line.serviceLabel}</span>
                      <span style={{ color:"#475569" }}>{line.qty}</span>
                      <span style={{ color:"#64748b", fontSize:"0.875rem" }}>{line.unitPrice}</span>
                      <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#10b981", fontSize:"0.9375rem" }}>{line.lineTotal}</span>
                      <button onClick={()=>setOrderLines(orderLines.filter(l=>l.id!==line.id))} style={{ width:28, height:28, borderRadius:7, border:"1px solid #fee2e2", background:"#fef2f2", color:"#dc2626", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}><Trash2 size={13} /></button>
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom:"1.125rem" }}>
                  <label style={{ ...lbl, marginBottom:"0.625rem" }}>Service Type</label>
                  <div style={{ display:"flex", gap:"0.625rem" }}>
                    {[{v:"regular",label:"Regular",sub:"Standard turnaround"},{v:"express",label:"⚡ Express",sub:"1.5× price · priority"}].map(opt=>(
                      <button key={opt.v} onClick={()=>setServiceType(opt.v)} className={`stype${serviceType===opt.v?" on":""}`}>
                        {opt.label}<br/><span style={{ fontSize:"0.75rem", fontWeight:400, opacity:0.7 }}>{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ background:"#f8fafc", borderRadius:"12px", padding:"1rem 1.25rem" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.5rem" }}><span style={{ color:"#64748b" }}>Subtotal</span><span style={{ fontWeight:600, color:"#334155" }}>{subtotal.toLocaleString()} Birr</span></div>
                  {serviceType==="express"&&<div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.5rem" }}><span style={{ color:"#f59e0b" }}>Express surcharge (×1.5)</span><span style={{ fontWeight:600, color:"#f59e0b" }}>+{(total-subtotal).toLocaleString()} Birr</span></div>}
                  <div style={{ height:1, background:"#e2e8f0", margin:"0.75rem 0" }} />
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#0f172a", fontSize:"1.0625rem" }}>Total</span>
                    <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, color:"#1D4771", fontSize:"1.375rem" }}>{total.toLocaleString()} Birr</span>
                  </div>
                </div>
              </div>
            )}

            {/* 4 — Pickup Date */}
            {orderLines.length > 0 && (
              <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0" }}>
                {secHead(<Calendar size={14} color="white" />, "Pickup Date")}
                <div style={{ maxWidth:"260px" }}>
                  <label style={lbl}>Expected Pickup</label>
                  <input className="nfi" style={fi} type="date" value={pickupDate} onChange={e=>setPickupDate(e.target.value)} min={new Date().toISOString().split("T")[0]} />
                </div>
              </div>
            )}

            {/* 5 — Payment */}
            {orderLines.length > 0 && (
              <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0" }}>
                {secHead(<Wallet size={14} color="white" />, "Payment")}
                <div style={{ display:"flex", gap:"0.625rem", marginBottom:"1.125rem" }}>
                  {PAY_METHODS.map(pm=>(
                    <div key={pm.v} className={`npay${payMethod===pm.v?" on":""}`} onClick={()=>setPayMethod(pm.v)}>
                      <div style={{ display:"flex", justifyContent:"center", marginBottom:"0.5rem" }}>{pm.icon(payMethod===pm.v)}</div>
                      <p style={{ fontWeight:700, color:payMethod===pm.v?"#1D4771":"#475569", fontSize:"0.875rem", fontFamily:"'Plus Jakarta Sans',sans-serif", whiteSpace:"nowrap" }}>{pm.label}</p>
                    </div>
                  ))}
                </div>
                {payMethod==="cash" && (
                  <div style={{ padding:"1.125rem", background:"#f8fafc", borderRadius:"12px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.875rem" }}>
                    <div><label style={lbl}>Amount Received</label><input className="nfi" style={fi} type="number" placeholder="0" value={amountReceived} onChange={e=>setAmountReceived(e.target.value)} /></div>
                    <div><label style={lbl}>Change to Give</label>
                      <div style={{ ...fi, background:change>0?"#f0fdf4":"#f8fafc", color:change>0?"#16a34a":"#94a3b8", fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"1.0625rem", display:"flex", alignItems:"center", border:`1.5px solid ${change>0?"#86efac":"#e2e8f0"}` }}>
                        {amountReceived?`${change.toLocaleString()} Birr`:"—"}
                      </div>
                    </div>
                  </div>
                )}
                {payMethod==="bank" && (
                  <div style={{ padding:"1.125rem", background:"#f8fafc", borderRadius:"12px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.875rem" }}>
                    <div><label style={lbl}>Bank / Service</label>
                      <select className="nfi nsel" style={fi} value={selectedBank} onChange={e=>setSelectedBank(e.target.value)}>
                        <option value="">Choose bank…</option>{BANKS.map(b=><option key={b} value={b}>{b}</option>)}
                      </select>
                    </div>
                    <div><label style={lbl}>Amount Paid</label><input className="nfi" style={fi} type="number" placeholder="0" value={bankAmount} onChange={e=>setBankAmount(e.target.value)} /></div>
                  </div>
                )}
                {payMethod==="half" && (
                  <div style={{ padding:"1.125rem", background:"#f8fafc", borderRadius:"12px" }}>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.875rem", marginBottom:"1rem" }}>
                      <div>
                        <label style={lbl}>Amount to Pay Now</label>
                        <input className="nfi" style={fi} type="number" placeholder={`Default: ${halfAmount}`} value={halfCustomAmount} onChange={e=>setHalfCustomAmount(e.target.value)} />
                        <p style={{ fontSize:"0.75rem", color:"#94a3b8", marginTop:"0.3rem" }}>Leave blank to use half ({halfAmount} Birr)</p>
                      </div>
                      <div><label style={lbl}>Balance Due After</label>
                        <div style={{ ...fi, background:"#fef2f2", color:"#dc2626", fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"1.0625rem", display:"flex", alignItems:"center", border:"1.5px solid #fecaca" }}>{balanceDue.toLocaleString()} Birr</div>
                      </div>
                    </div>
                    <div style={{ padding:"0.75rem 1rem", background:"white", borderRadius:"10px", border:"1px solid #e2e8f0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <span style={{ color:"#64748b", fontSize:"0.875rem" }}>Paying now</span>
                      <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#10b981", fontSize:"1.0625rem" }}>{paidNow.toLocaleString()} Birr</span>
                    </div>
                  </div>
                )}
                {payMethod==="later" && (
                  <div style={{ padding:"1rem 1.125rem", background:"#fffbeb", borderRadius:"12px", border:"1.5px solid #fde68a", display:"flex", alignItems:"center", gap:"0.625rem" }}>
                    <Timer size={18} style={{ color:"#d97706", flexShrink:0 }} />
                    <div>
                      <p style={{ fontSize:"0.9375rem", color:"#92400e", fontWeight:600 }}>Full amount due on pickup</p>
                      <p style={{ fontSize:"0.875rem", color:"#b45309" }}><strong>{total.toLocaleString()} Birr</strong> will be added to the customer's balance.</p>
                    </div>
                  </div>
                )}
                {payMethod && total > 0 && (
                  <div style={{ marginTop:"0.875rem", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.625rem" }}>
                    <div style={{ padding:"0.75rem 1rem", background:"rgba(16,185,129,0.07)", borderRadius:"10px", border:"1px solid rgba(16,185,129,0.2)" }}>
                      <p style={{ fontSize:"0.75rem", color:"#059669", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:"0.2rem" }}>Paid Now</p>
                      <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, color:"#10b981", fontSize:"1.25rem" }}>{paidNow.toLocaleString()} Birr</p>
                    </div>
                    <div style={{ padding:"0.75rem 1rem", background:balanceDue>0?"rgba(239,68,68,0.07)":"rgba(16,185,129,0.07)", borderRadius:"10px", border:`1px solid ${balanceDue>0?"rgba(239,68,68,0.2)":"rgba(16,185,129,0.2)"}` }}>
                      <p style={{ fontSize:"0.75rem", color:balanceDue>0?"#dc2626":"#059669", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:"0.2rem" }}>Balance Due</p>
                      <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, color:balanceDue>0?"#ef4444":"#10b981", fontSize:"1.25rem" }}>{balanceDue.toLocaleString()} Birr</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{ padding:"1.125rem 2rem", background:"white", borderTop:"1px solid #e2e8f0", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
            <p style={{ fontSize:"0.875rem", color:"#94a3b8" }}>
              {orderLines.length>0 ? <><strong style={{ color:"#0f172a" }}>{orderLines.length}</strong> items · <strong style={{ color:"#1D4771" }}>{total.toLocaleString()} Birr</strong></> : "No items added yet"}
            </p>
            <div style={{ display:"flex", gap:"0.625rem" }}>
              <button onClick={onClose} style={{ padding:"0.6875rem 1.125rem", borderRadius:"11px", border:"2px solid #e2e8f0", background:"white", color:"#64748b", fontWeight:600, fontSize:"0.9375rem", cursor:"pointer", fontFamily:"'Inter',sans-serif" }}>Cancel</button>
              <button onClick={handlePrintDirect} disabled={!canCreate}
                style={{ padding:"0.6875rem 1.125rem", borderRadius:"11px", border:"2px solid #e2e8f0", background:canCreate?"white":"#f8fafc", color:canCreate?"#475569":"#cbd5e1", fontWeight:600, fontSize:"0.9375rem", cursor:canCreate?"pointer":"not-allowed", display:"flex", alignItems:"center", gap:"0.375rem", fontFamily:"'Inter',sans-serif" }}>
                <Printer size={15} /> Print
              </button>
              <button onClick={handleCreate} disabled={!canCreate}
                style={{ padding:"0.6875rem 1.5rem", borderRadius:"11px", border:"none", background:canCreate?"linear-gradient(135deg,#1D4771,#54B6C3)":"#e2e8f0", color:canCreate?"white":"#94a3b8", fontWeight:700, fontSize:"0.9375rem", cursor:canCreate?"pointer":"not-allowed", display:"flex", alignItems:"center", gap:"0.5rem", transition:"all 0.2s", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
                <CheckCircle size={15} /> Create Order · {orderId}
              </button>
            </div>
          </div>
        </div>
      </div>
      {showPrint && printOrder && <PrintPreview order={printOrder} onClose={()=>setShowPrint(false)} />}
    </>
  );
}