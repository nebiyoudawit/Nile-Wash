import { useState, useRef } from "react";
import {
  X, Calendar, Clock, Package, User, Phone, Edit2, Check,
  Printer, DollarSign, CreditCard, ChevronDown, MapPin
} from "lucide-react";

// ── Mock order data ────────────────────────────────────────
const MOCK_ORDER = {
  id: "LS-007",
  customerId: "C001",
  customerName: "Abebe Kebede",
  customerPhone: "+251 911 234 567",
  status: "washing",
  serviceType: "regular",
  createdDate: "Feb 10, 2026",
  createdTime: "09:30 AM",
  pickupDate: "Feb 17, 2026",
  items: [
    { id: 1, itemLabel: "Shirt", serviceLabel: "Wash & Fold", qty: 3, unitPrice: 35, lineTotal: 105 },
    { id: 2, itemLabel: "Trouser", serviceLabel: "Dry Clean", qty: 2, unitPrice: 68, lineTotal: 136 },
  ],
  subtotal: 241,
  total: 241,
  paidNow: 61,
  balanceDue: 180,
  paymentHistory: [
    { id: 1, date: "Feb 10, 2026", time: "09:35 AM", method: "Cash", amount: 61, note: "Initial payment at order creation" },
  ],
};

const STATUSES = [
  { value: "new",       label: "New",       color: "#1e40af", bg: "#dbeafe" },
  { value: "washing",   label: "Washing",   color: "#92400e", bg: "#fef3c7" },
  { value: "ready",     label: "Ready",     color: "#065f46", bg: "#d1fae5" },
  { value: "delivered", label: "Delivered", color: "#475569", bg: "#f1f5f9" },
  { value: "canceled",  label: "Canceled",  color: "#991b1b", bg: "#fee2e2" },
];

// ── Print Receipt Component ────────────────────────────────
function PrintReceipt({ order, onClose }) {
  const receiptRef = useRef();

  const handlePrint = () => {
    const win = window.open("", "_blank");
    if (!win) { alert("Allow popups and try again."); return; }
    win.document.write(`<!DOCTYPE html><html><head><title>Receipt – ${order.id}</title>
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

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:2000, padding:"1rem", backdropFilter:"blur(6px)" }}>
      <style>{`@keyframes ppIn{from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)}}`}</style>
      <div style={{ background:"white", borderRadius:"20px", width:"100%", maxWidth:"500px", animation:"ppIn 0.22s ease-out", overflow:"hidden", boxShadow:"0 32px 80px rgba(0,0,0,0.3)" }}>
        <div style={{ padding:"1.125rem 1.5rem", background:"#0f172a", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"0.625rem" }}>
            <Printer size={17} color="#54B6C3" />
            <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"white", fontSize:"1rem" }}>Print Receipt</span>
          </div>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:8, border:"none", background:"rgba(255,255,255,0.1)", color:"white", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <X size={15} />
          </button>
        </div>

        <div style={{ padding:"1.25rem", background:"#f1f5f9", display:"flex", justifyContent:"center", maxHeight:"70vh", overflowY:"auto" }}>
          <div ref={receiptRef} style={{ background:"white", width:"290px", padding:"18px 16px", fontFamily:"'Courier New',monospace", fontSize:"12.5px", boxShadow:"0 2px 12px rgba(0,0,0,0.1)", lineHeight:"1.55" }}>
            <div style={{ textAlign:"center", marginBottom:"10px" }}>
              <div style={{ fontSize:"21px", fontWeight:"bold", letterSpacing:"3px", marginBottom:"2px" }}>NILE WASH</div>
              <div style={{ fontSize:"11px", color:"#666" }}>Laundry & Dry Cleaning</div>
              <div style={{ fontSize:"11px", color:"#666" }}>Bole, Addis Ababa · +251 911 000 000</div>
            </div>
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span style={{ fontWeight:"bold" }}>Order ID:</span><span>{order.id}</span></div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Created:</span><span>{order.createdDate} {order.createdTime}</span></div>
            {order.pickupDate && <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Pickup:</span><span>{order.pickupDate}</span></div>}
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ fontWeight:"bold", marginBottom:"2px" }}>Customer:</div>
            <div style={{ marginBottom:"2px" }}>{order.customerName}</div>
            {order.customerPhone && <div style={{ fontSize:"11px", color:"#444", marginBottom:"2px" }}>{order.customerPhone}</div>}
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ fontWeight:"bold", marginBottom:"5px" }}>Items:</div>
            {order.items.map((item, i) => (
              <div key={i} style={{ marginBottom:"5px" }}>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontWeight:"bold" }}>{item.itemLabel}</span>
                  <span>{item.lineTotal} Birr</span>
                </div>
                <div style={{ fontSize:"11px", color:"#555" }}>{item.serviceLabel} × {item.qty} @ {item.unitPrice} Birr</div>
              </div>
            ))}
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Subtotal:</span><span>{order.subtotal} Birr</span></div>
            {order.serviceType === "express" && <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}><span>Express (×1.5):</span><span>+{order.total - order.subtotal} Birr</span></div>}
            <div style={{ display:"flex", justifyContent:"space-between", fontWeight:"bold", fontSize:"14px", marginTop:"4px" }}><span>TOTAL:</span><span>{order.total} Birr</span></div>
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ fontWeight:"bold", marginBottom:"3px" }}>Payment:</div>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"2px" }}><span>Paid to Date:</span><span style={{ fontWeight:"bold" }}>{order.paidNow} Birr</span></div>
            {order.balanceDue > 0 && <div style={{ display:"flex", justifyContent:"space-between", color:"#c00", fontWeight:"bold" }}><span>Balance Due:</span><span>{order.balanceDue} Birr</span></div>}
            <div style={{ borderTop:"1px dashed #000", margin:"9px 0" }} />
            <div style={{ textAlign:"center" }}>
              <div style={{ border:"2px solid #000", display:"inline-block", padding:"3px 12px", fontSize:"11px", letterSpacing:"2px", fontWeight:"bold" }}>
                {order.balanceDue > 0 ? "BALANCE DUE" : "PAID IN FULL"}
              </div>
            </div>
            <div style={{ textAlign:"center", fontSize:"11px", color:"#666", marginTop:"9px" }}>Thank you for choosing Nile Wash!</div>
          </div>
        </div>

        <div style={{ padding:"1rem 1.5rem", display:"flex", justifyContent:"flex-end", gap:"0.625rem", borderTop:"1px solid #e2e8f0", background:"white" }}>
          <button onClick={onClose} style={{ padding:"0.625rem 1rem", borderRadius:"10px", border:"2px solid #e2e8f0", background:"white", color:"#64748b", fontWeight:600, cursor:"pointer", fontFamily:"'Inter',sans-serif" }}>Close</button>
          <button onClick={handlePrint}
            style={{ padding:"0.625rem 1.25rem", borderRadius:"10px", border:"none", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
            <Printer size={15} /> Print
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Modal ─────────────────────────────────────────────
export function OrderDetailsModal({ isOpen, orderId, onClose, onTakePayment, onPickup }) {
  const [order] = useState(MOCK_ORDER); // In real app, fetch by orderId
  const [editingStatus, setEditingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState(order.status);
  const [showPrint, setShowPrint] = useState(false);

  if (!isOpen) return null;

  const handleSaveStatus = () => {
    // Save newStatus to backend
    setEditingStatus(false);
  };

  const currentStatus = STATUSES.find(s => s.value === (editingStatus ? newStatus : order.status));
  const fi = { width:"100%", padding:"0.6875rem 0.875rem", border:"1.5px solid #e2e8f0", borderRadius:"10px", fontSize:"0.9375rem", fontFamily:"'Inter',sans-serif", background:"white", outline:"none", transition:"border-color 0.2s", boxSizing:"border-box" };

  return (
    <>
      <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:"1rem", backdropFilter:"blur(6px)" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
          @keyframes modIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
          .odsel{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 0.75rem center;padding-right:2.25rem!important}
        `}</style>

        <div style={{ background:"#f8fafc", borderRadius:"24px", width:"100%", maxWidth:"820px", maxHeight:"92vh", display:"flex", flexDirection:"column", animation:"modIn 0.28s ease-out", overflow:"hidden", boxShadow:"0 24px 64px rgba(0,0,0,0.2)" }}>

          {/* Header */}
          <div style={{ padding:"1.375rem 2rem", background:"linear-gradient(135deg,#1D4771,#0f3355)", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
            <div style={{ display:"flex", alignItems:"center", gap:"0.875rem" }}>
              <div style={{ width:40, height:40, borderRadius:12, background:"rgba(84,182,195,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Package size={20} color="#54B6C3" />
              </div>
              <div>
                <h2 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:"1.1875rem", color:"white" }}>Order Details</h2>
                <p style={{ fontSize:"0.8125rem", color:"rgba(255,255,255,0.45)", marginTop:"0.1rem" }}>{order.id} · {order.customerName}</p>
              </div>
            </div>
            <button onClick={onClose} style={{ width:34, height:34, borderRadius:9, border:"none", background:"rgba(255,255,255,0.1)", color:"white", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}
              onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.2)"}
              onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.1)"}>
              <X size={17} />
            </button>
          </div>

          {/* Body */}
          <div style={{ overflowY:"auto", flex:1, padding:"1.5rem 2rem" }}>

            {/* ── Basic Info ── */}
            <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0", marginBottom:"1.125rem" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1.125rem" }}>
                <div style={{ width:26, height:26, borderRadius:7, background:"linear-gradient(135deg,#1D4771,#54B6C3)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <Package size={13} color="white" />
                </div>
                <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"0.8125rem", color:"#0f172a", textTransform:"uppercase", letterSpacing:"0.07em" }}>Basic Information</span>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0.875rem", marginBottom:"1rem" }}>
                <div>
                  <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"0.3rem" }}>Order ID</p>
                  <p style={{ fontWeight:700, color:"#1D4771", fontSize:"1rem", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{order.id}</p>
                </div>
                <div>
                  <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"0.3rem" }}>Customer</p>
                  <p style={{ fontWeight:600, color:"#0f172a", fontSize:"0.9375rem" }}>{order.customerName}</p>
                  <p style={{ fontSize:"0.8125rem", color:"#64748b", marginTop:"0.125rem" }}>{order.customerPhone}</p>
                </div>
                <div>
                  <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"0.3rem" }}>Service Type</p>
                  <p style={{ fontWeight:600, color:"#0f172a", fontSize:"0.9375rem" }}>{order.serviceType === "express" ? "⚡ Express" : "Regular"}</p>
                </div>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0.875rem" }}>
                <div>
                  <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"0.3rem" }}>Created</p>
                  <p style={{ fontWeight:600, color:"#0f172a", fontSize:"0.9375rem" }}>{order.createdDate}</p>
                  <p style={{ fontSize:"0.8125rem", color:"#64748b" }}>{order.createdTime}</p>
                </div>
                <div>
                  <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"0.3rem" }}>Pickup Date</p>
                  <p style={{ fontWeight:600, color:"#0f172a", fontSize:"0.9375rem" }}>{order.pickupDate}</p>
                </div>
                <div>
                  <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"0.3rem" }}>Current Status</p>
                  {!editingStatus ? (
                    <div style={{ display:"flex", alignItems:"center", gap:"0.5rem" }}>
                      <span style={{ padding:"0.3rem 0.75rem", borderRadius:"100px", fontSize:"0.75rem", fontWeight:700, background:currentStatus.bg, color:currentStatus.color, textTransform:"uppercase", letterSpacing:"0.04em" }}>
                        {currentStatus.label}
                      </span>
                      <button onClick={() => setEditingStatus(true)} style={{ width:26, height:26, borderRadius:6, border:"1px solid #e2e8f0", background:"white", color:"#64748b", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                        <Edit2 size={12} />
                      </button>
                    </div>
                  ) : (
                    <div style={{ display:"flex", gap:"0.5rem" }}>
                      <select className="odsel" style={{ ...fi, padding:"0.4rem 0.75rem", fontSize:"0.8125rem" }} value={newStatus} onChange={e=>setNewStatus(e.target.value)}>
                        {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                      <button onClick={handleSaveStatus} style={{ padding:"0.4rem 0.75rem", borderRadius:8, border:"none", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", fontWeight:600, fontSize:"0.75rem", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.25rem", fontFamily:"'Inter',sans-serif" }}>
                        <Check size={12} /> Save
                      </button>
                      <button onClick={() => { setEditingStatus(false); setNewStatus(order.status); }} style={{ padding:"0.4rem 0.75rem", borderRadius:8, border:"1px solid #e2e8f0", background:"white", color:"#64748b", fontWeight:600, fontSize:"0.75rem", cursor:"pointer", fontFamily:"'Inter',sans-serif" }}>
                        <X size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── Order Items ── */}
            <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0", marginBottom:"1.125rem" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1rem" }}>
                <div style={{ width:26, height:26, borderRadius:7, background:"linear-gradient(135deg,#1D4771,#54B6C3)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <Package size={13} color="white" />
                </div>
                <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"0.8125rem", color:"#0f172a", textTransform:"uppercase", letterSpacing:"0.07em" }}>Order Items</span>
              </div>

              <div style={{ border:"1px solid #f1f5f9", borderRadius:"12px", overflow:"hidden", marginBottom:"1rem" }}>
                <div style={{ display:"grid", gridTemplateColumns:"1.5fr 1fr 80px 100px 100px", padding:"0.625rem 1rem", background:"#f8fafc", borderBottom:"1px solid #e2e8f0", gap:"0.5rem" }}>
                  {["Item","Service","Qty","Unit Price","Total"].map(h => (
                    <span key={h} style={{ fontSize:"0.6875rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em" }}>{h}</span>
                  ))}
                </div>
                {order.items.map(item => (
                  <div key={item.id} style={{ display:"grid", gridTemplateColumns:"1.5fr 1fr 80px 100px 100px", padding:"0.875rem 1rem", borderBottom:"1px solid #f1f5f9", alignItems:"center", gap:"0.5rem" }}>
                    <span style={{ fontWeight:600, color:"#0f172a", fontSize:"0.9375rem" }}>{item.itemLabel}</span>
                    <span style={{ color:"#64748b", fontSize:"0.875rem" }}>{item.serviceLabel}</span>
                    <span style={{ color:"#475569", fontSize:"0.9375rem" }}>{item.qty}</span>
                    <span style={{ color:"#64748b", fontSize:"0.875rem" }}>{item.unitPrice} Birr</span>
                    <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#10b981", fontSize:"0.9375rem" }}>{item.lineTotal} Birr</span>
                  </div>
                ))}
              </div>

              <div style={{ background:"#f8fafc", borderRadius:"12px", padding:"1rem 1.25rem" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.5rem" }}>
                  <span style={{ color:"#64748b", fontSize:"0.9375rem" }}>Subtotal</span>
                  <span style={{ fontWeight:600, color:"#334155" }}>{order.subtotal} Birr</span>
                </div>
                {order.serviceType === "express" && (
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.5rem" }}>
                    <span style={{ color:"#f59e0b", fontSize:"0.9375rem" }}>Express surcharge (×1.5)</span>
                    <span style={{ fontWeight:600, color:"#f59e0b" }}>+{order.total - order.subtotal} Birr</span>
                  </div>
                )}
                <div style={{ height:1, background:"#e2e8f0", margin:"0.75rem 0" }} />
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#0f172a", fontSize:"1.0625rem" }}>Total</span>
                  <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, color:"#1D4771", fontSize:"1.375rem" }}>{order.total} Birr</span>
                </div>
              </div>
            </div>

            {/* ── Payment Info ── */}
            <div style={{ background:"white", borderRadius:"16px", padding:"1.375rem", border:"1px solid #e2e8f0", marginBottom:"1.125rem" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1rem" }}>
                <div style={{ width:26, height:26, borderRadius:7, background:"linear-gradient(135deg,#1D4771,#54B6C3)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <CreditCard size={13} color="white" />
                </div>
                <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:"0.8125rem", color:"#0f172a", textTransform:"uppercase", letterSpacing:"0.07em" }}>Payment Information</span>
              </div>

              {/* Summary boxes */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0.75rem", marginBottom:"1.125rem" }}>
                {[
                  { label:"Total Amount",   value:`${order.total} Birr`,      color:"#0f172a" },
                  { label:"Paid to Date",   value:`${order.paidNow} Birr`,    color:"#10b981" },
                  { label:"Balance Due",    value:order.balanceDue > 0 ? `${order.balanceDue} Birr` : "Paid ✓", color:order.balanceDue>0?"#dc2626":"#10b981" },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ padding:"0.875rem", background:"#f8fafc", borderRadius:"10px", border:"1px solid #f1f5f9" }}>
                    <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"0.3rem" }}>{label}</p>
                    <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, color, fontSize:"1.125rem" }}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Payment history */}
              <div style={{ marginBottom:"0.5rem" }}>
                <p style={{ fontSize:"0.75rem", fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"0.625rem" }}>Payment History</p>
                {order.paymentHistory.length > 0 ? (
                  <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem" }}>
                    {order.paymentHistory.map(payment => (
                      <div key={payment.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0.75rem 1rem", background:"#f8fafc", borderRadius:"10px", border:"1px solid #f1f5f9" }}>
                        <div>
                          <p style={{ fontWeight:600, color:"#0f172a", fontSize:"0.9375rem", marginBottom:"0.125rem" }}>{payment.date} · {payment.time}</p>
                          <p style={{ fontSize:"0.8125rem", color:"#64748b" }}>{payment.method} · {payment.note}</p>
                        </div>
                        <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, color:"#10b981", fontSize:"1rem" }}>+{payment.amount} Birr</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize:"0.875rem", color:"#94a3b8", fontStyle:"italic" }}>No payments recorded yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div style={{ padding:"1.125rem 2rem", background:"white", borderTop:"1px solid #e2e8f0", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 }}>
            <button onClick={onClose} style={{ padding:"0.6875rem 1.125rem", borderRadius:"11px", border:"2px solid #e2e8f0", background:"white", color:"#64748b", fontWeight:600, fontSize:"0.9375rem", cursor:"pointer", fontFamily:"'Inter',sans-serif" }}>
              Cancel
            </button>

            <div style={{ display:"flex", gap:"0.625rem" }}>
              {/* Take Payment */}
              <button onClick={() => onTakePayment?.(order.id)}
                style={{ padding:"0.6875rem 1.125rem", borderRadius:"11px", border:"2px solid #e2e8f0", background:"white", color:"#475569", fontWeight:600, fontSize:"0.9375rem", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Inter',sans-serif" }}>
                <DollarSign size={15} /> Take Payment
              </button>

              {/* Pickup */}
              <button onClick={() => onPickup?.(order.id)}
                disabled={order.status !== "ready"}
                style={{ padding:"0.6875rem 1.125rem", borderRadius:"11px", border: order.status === "ready" ? "2px solid #e2e8f0" : "none", background: order.status === "ready" ? "white" : "#f1f5f9", color: order.status === "ready" ? "#475569" : "#cbd5e1", fontWeight:600, fontSize:"0.9375rem", cursor: order.status === "ready" ? "pointer" : "not-allowed", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Inter',sans-serif" }}>
                <Package size={15} /> Pickup
              </button>

              {/* Print Receipt */}
              <button onClick={() => setShowPrint(true)}
                style={{ padding:"0.6875rem 1.25rem", borderRadius:"11px", border:"none", background:"linear-gradient(135deg,#1D4771,#54B6C3)", color:"white", fontWeight:700, fontSize:"0.9375rem", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.5rem", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
                <Printer size={15} /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPrint && <PrintReceipt order={order} onClose={() => setShowPrint(false)} />}
    </>
  );
}