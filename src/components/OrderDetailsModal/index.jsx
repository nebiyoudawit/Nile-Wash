import { useState, useRef } from "react";

import {
  X,
  Calendar,
  Clock,
  Package,
  User,
  Phone,
  Edit2,
  Check,
  Printer,
  DollarSign,
  CreditCard,
  ChevronDown,
  MapPin,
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
    {
      id: 1,
      itemLabel: "Shirt",
      serviceLabel: "Wash & Fold",
      qty: 3,
      unitPrice: 35,
      lineTotal: 105,
    },

    {
      id: 2,
      itemLabel: "Trouser",
      serviceLabel: "Dry Clean",
      qty: 2,
      unitPrice: 68,
      lineTotal: 136,
    },
  ],

  subtotal: 241,

  total: 241,

  paidNow: 61,

  balanceDue: 180,

  paymentHistory: [
    {
      id: 1,
      date: "Feb 10, 2026",
      time: "09:35 AM",
      method: "Cash",
      amount: 61,
      note: "Initial payment at order creation",
    },
  ],
};

const STATUSES = [
  { value: "new", label: "New", color: "#1e40af", bg: "#dbeafe" },

  { value: "washing", label: "Washing", color: "#92400e", bg: "#fef3c7" },

  { value: "ready", label: "Ready", color: "#065f46", bg: "#d1fae5" },

  { value: "delivered", label: "Delivered", color: "#475569", bg: "#f1f5f9" },

  { value: "canceled", label: "Canceled", color: "#991b1b", bg: "#fee2e2" },
];

// ── Print Receipt Component ────────────────────────────────

function PrintReceipt({ order, onClose }) {
  const receiptRef = useRef();

  const handlePrint = () => {
    const win = window.open("", "_blank");

    if (!win) {
      alert("Allow popups and try again.");
      return;
    }

    win.document
      .write(`<!DOCTYPE html><html><head><title>Receipt – ${order.id}</title>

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

    win.document.close();
    win.focus();

    setTimeout(() => {
      win.print();
      win.close();
    }, 250);
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <div className="w-full max-w-[500px] animate-[ppIn_0.22s_ease-out] overflow-hidden rounded-[20px] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.3)]">
        <div className="flex items-center justify-between bg-[#0f172a] px-6 py-[1.125rem]">
          <div className="flex items-center gap-2.5">
            <Printer size={17} color="#54B6C3" />

            <span className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-white">
              Print Receipt
            </span>
          </div>

          <button
            onClick={onClose}
            className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-lg border-none bg-white/10 text-white"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex max-h-[70vh] justify-center overflow-y-auto bg-[#f1f5f9] p-5">
          <div
            ref={receiptRef}
            className="w-[290px] bg-white p-4 font-['Courier_New',monospace] text-[12.5px] leading-[1.55] shadow-[0_2px_12px_rgba(0,0,0,0.1)]"
          >
            <div className="mb-2.5 text-center">
              <div className="mb-0.5 text-[21px] font-bold tracking-[3px]">
                NILE WASH
              </div>

              <div className="text-[11px] text-[#666]">
                Laundry & Dry Cleaning
              </div>

              <div className="text-[11px] text-[#666]">
                Bole, Addis Ababa · +251 911 000 000
              </div>
            </div>

            <div className="my-2 border-t border-dashed border-black" />

            <div className="mb-[3px] flex justify-between">
              <span className="font-bold">Order ID:</span>
              <span>{order.id}</span>
            </div>

            <div className="mb-[3px] flex justify-between">
              <span>Created:</span>
              <span>
                {order.createdDate} {order.createdTime}
              </span>
            </div>

            {order.pickupDate && (
              <div className="mb-[3px] flex justify-between">
                <span>Pickup:</span>
                <span>{order.pickupDate}</span>
              </div>
            )}

            <div className="my-2 border-t border-dashed border-black" />

            <div className="mb-0.5 font-bold">Customer:</div>

            <div className="mb-0.5">{order.customerName}</div>

            {order.customerPhone && (
              <div className="mb-0.5 text-[11px] text-[#444]">
                {order.customerPhone}
              </div>
            )}

            <div className="my-2 border-t border-dashed border-black" />

            <div className="mb-1.5 font-bold">Items:</div>

            {order.items.map((item, i) => (
              <div key={i} className="mb-1.5">
                <div className="flex justify-between">
                  <span className="font-bold">{item.itemLabel}</span>

                  <span>{item.lineTotal} Birr</span>
                </div>

                <div className="text-[11px] text-[#555]">
                  {item.serviceLabel} × {item.qty} @ {item.unitPrice} Birr
                </div>
              </div>
            ))}

            <div className="my-2 border-t border-dashed border-black" />

            <div className="mb-[3px] flex justify-between">
              <span>Subtotal:</span>
              <span>{order.subtotal} Birr</span>
            </div>

            {order.serviceType === "express" && (
              <div className="mb-[3px] flex justify-between">
                <span>Express (×1.5):</span>
                <span>+{order.total - order.subtotal} Birr</span>
              </div>
            )}

            <div className="mt-1 flex justify-between text-[14px] font-bold">
              <span>TOTAL:</span>
              <span>{order.total} Birr</span>
            </div>

            <div className="my-2 border-t border-dashed border-black" />

            <div className="mb-[3px] font-bold">Payment:</div>

            <div className="mb-0.5 flex justify-between">
              <span>Paid to Date:</span>
              <span className="font-bold">{order.paidNow} Birr</span>
            </div>

            {order.balanceDue > 0 && (
              <div className="flex justify-between font-bold text-[#c00]">
                <span>Balance Due:</span>
                <span>{order.balanceDue} Birr</span>
              </div>
            )}

            <div className="my-2 border-t border-dashed border-black" />

            <div className="text-center">
              <div className="inline-block border-2 border-black px-3 py-[3px] text-[11px] font-bold tracking-[2px]">
                {order.balanceDue > 0 ? "BALANCE DUE" : "PAID IN FULL"}
              </div>
            </div>

            <div className="mt-2 text-center text-[11px] text-[#666]">
              Thank you for choosing Nile Wash!
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-[#e2e8f0] bg-white px-6 py-4">
          <button
            onClick={onClose}
            className="cursor-pointer rounded-[10px] border-2 border-[#e2e8f0] bg-white px-4 py-2.5 font-['Inter',sans-serif] font-semibold text-[#64748b]"
          >
            Close
          </button>

          <button
            onClick={handlePrint}
            className="flex cursor-pointer items-center gap-2 rounded-[10px] border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-5 py-2.5 font-['Plus_Jakarta_Sans',sans-serif] font-bold text-white"
          >
            <Printer size={15} /> Print
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Modal ─────────────────────────────────────────────

export function OrderDetailsModal({
  isOpen,
  orderId,
  onClose,
  onTakePayment,
  onPickup,
}) {
  const [order] = useState(MOCK_ORDER); // In real app, fetch by orderId

  const [editingStatus, setEditingStatus] = useState(false);

  const [newStatus, setNewStatus] = useState(order.status);

  const [showPrint, setShowPrint] = useState(false);

  if (!isOpen) return null;

  const handleSaveStatus = () => {
    // Save newStatus to backend

    setEditingStatus(false);
  };

  const currentStatus = STATUSES.find(
    (s) => s.value === (editingStatus ? newStatus : order.status),
  );

  return (
    <>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-md">
        <style>{`

          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');

          @keyframes modIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}

          @keyframes ppIn{from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)}}

          .odsel{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 0.75rem center;padding-right:2.25rem!important}

        `}</style>

        <div className="flex max-h-[92vh] w-full max-w-[820px] animate-[modIn_0.28s_ease-out] flex-col overflow-hidden rounded-3xl bg-[#f8fafc] shadow-[0_24px_64px_rgba(0,0,0,0.2)]">
          {/* Header */}

          <div className="flex shrink-0 items-center justify-between bg-gradient-to-br from-[#1D4771] to-[#0f3355] px-8 py-[1.375rem]">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(84,182,195,0.2)]">
                <Package size={20} color="#54B6C3" />
              </div>

              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.1875rem] font-extrabold text-white">
                  Order Details
                </h2>

                <p className="mt-px text-[0.8125rem] text-white/45">
                  {order.id} · {order.customerName}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-lg border-none bg-white/10 text-white hover:bg-white/20"
            >
              <X size={17} />
            </button>
          </div>

          {/* Body */}

          <div className="flex-1 overflow-y-auto px-8 py-6">
            {/* ── Basic Info ── */}

            <div className="mb-[1.125rem] rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
              <div className="mb-[1.125rem] flex items-center gap-2">
                <div className="flex h-[26px] w-[26px] items-center justify-center rounded-md bg-gradient-to-br from-[#1D4771] to-[#54B6C3]">
                  <Package size={13} color="white" />
                </div>

                <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.8125rem] font-bold uppercase tracking-[0.07em] text-[#0f172a]">
                  Basic Information
                </span>
              </div>

              <div className="mb-4 grid grid-cols-3 gap-3.5">
                <div>
                  <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                    Order ID
                  </p>

                  <p className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-[#1D4771]">
                    {order.id}
                  </p>
                </div>

                <div>
                  <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                    Customer
                  </p>

                  <p className="text-[0.9375rem] font-semibold text-[#0f172a]">
                    {order.customerName}
                  </p>

                  <p className="mt-0.5 text-[0.8125rem] text-[#64748b]">
                    {order.customerPhone}
                  </p>
                </div>

                <div>
                  <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                    Service Type
                  </p>

                  <p className="text-[0.9375rem] font-semibold text-[#0f172a]">
                    {order.serviceType === "express" ? "⚡ Express" : "Regular"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3.5">
                <div>
                  <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                    Created
                  </p>

                  <p className="text-[0.9375rem] font-semibold text-[#0f172a]">
                    {order.createdDate}
                  </p>

                  <p className="text-[0.8125rem] text-[#64748b]">
                    {order.createdTime}
                  </p>
                </div>

                <div>
                  <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                    Pickup Date
                  </p>

                  <p className="text-[0.9375rem] font-semibold text-[#0f172a]">
                    {order.pickupDate}
                  </p>
                </div>

                <div>
                  <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                    Current Status
                  </p>

                  {!editingStatus ? (
                    <div className="flex items-center gap-2">
                      <span
                        className="rounded-full px-3 py-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.04em]"
                        style={{
                          background: currentStatus.bg,
                          color: currentStatus.color,
                        }}
                      >
                        {currentStatus.label}
                      </span>

                      <button
                        onClick={() => setEditingStatus(true)}
                        className="flex h-[26px] w-[26px] cursor-pointer items-center justify-center rounded-md border border-[#e2e8f0] bg-white text-[#64748b]"
                      >
                        <Edit2 size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <select
                        className="odsel w-full rounded-[10px] border-[1.5px] border-[#e2e8f0] bg-white px-3 py-2 font-['Inter',sans-serif] text-[0.8125rem] font-normal outline-none transition-[border-color] duration-200"
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={handleSaveStatus}
                        className="flex cursor-pointer items-center gap-1 rounded-lg border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-3 py-2 font-['Inter',sans-serif] text-[0.75rem] font-semibold text-white"
                      >
                        <Check size={12} /> Save
                      </button>

                      <button
                        onClick={() => {
                          setEditingStatus(false);
                          setNewStatus(order.status);
                        }}
                        className="flex cursor-pointer items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 font-['Inter',sans-serif] text-[0.75rem] font-semibold text-[#64748b]"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── Order Items ── */}

            <div className="mb-[1.125rem] rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-[26px] w-[26px] items-center justify-center rounded-md bg-gradient-to-br from-[#1D4771] to-[#54B6C3]">
                  <Package size={13} color="white" />
                </div>

                <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.8125rem] font-bold uppercase tracking-[0.07em] text-[#0f172a]">
                  Order Items
                </span>
              </div>

              <div className="mb-4 overflow-hidden rounded-xl border border-[#f1f5f9]">
                <div className="grid grid-cols-[1.5fr_1fr_80px_100px_100px] gap-2 border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-[0.625rem]">
                  {["Item", "Service", "Qty", "Unit Price", "Total"].map(
                    (h) => (
                      <span
                        key={h}
                        className="text-[0.6875rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]"
                      >
                        {h}
                      </span>
                    ),
                  )}
                </div>

                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-[1.5fr_1fr_80px_100px_100px] items-center gap-2 border-b border-[#f1f5f9] px-4 py-3.5"
                  >
                    <span className="text-[0.9375rem] font-semibold text-[#0f172a]">
                      {item.itemLabel}
                    </span>

                    <span className="text-sm text-[#64748b]">
                      {item.serviceLabel}
                    </span>

                    <span className="text-[0.9375rem] text-[#475569]">
                      {item.qty}
                    </span>

                    <span className="text-sm text-[#64748b]">
                      {item.unitPrice} Birr
                    </span>

                    <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.9375rem] font-bold text-emerald-500">
                      {item.lineTotal} Birr
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#f8fafc] p-4">
                <div className="mb-2 flex justify-between">
                  <span className="text-[0.9375rem] text-[#64748b]">
                    Subtotal
                  </span>

                  <span className="font-semibold text-[#334155]">
                    {order.subtotal} Birr
                  </span>
                </div>

                {order.serviceType === "express" && (
                  <div className="mb-2 flex justify-between">
                    <span className="text-[0.9375rem] text-amber-500">
                      Express surcharge (×1.5)
                    </span>

                    <span className="font-semibold text-amber-500">
                      +{order.total - order.subtotal} Birr
                    </span>
                  </div>
                )}

                <div className="my-3 h-px bg-[#e2e8f0]" />

                <div className="flex items-center justify-between">
                  <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.0625rem] font-bold text-[#0f172a]">
                    Total
                  </span>

                  <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.375rem] font-extrabold text-[#1D4771]">
                    {order.total} Birr
                  </span>
                </div>
              </div>
            </div>

            {/* ── Payment Info ── */}

            <div className="mb-[1.125rem] rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-[26px] w-[26px] items-center justify-center rounded-md bg-gradient-to-br from-[#1D4771] to-[#54B6C3]">
                  <CreditCard size={13} color="white" />
                </div>

                <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.8125rem] font-bold uppercase tracking-[0.07em] text-[#0f172a]">
                  Payment Information
                </span>
              </div>

              {/* Summary boxes */}

              <div className="mb-[1.125rem] grid grid-cols-3 gap-3">
                {[
                  {
                    label: "Total Amount",
                    value: `${order.total} Birr`,
                    color: "#0f172a",
                  },

                  {
                    label: "Paid to Date",
                    value: `${order.paidNow} Birr`,
                    color: "#10b981",
                  },

                  {
                    label: "Balance Due",
                    value:
                      order.balanceDue > 0
                        ? `${order.balanceDue} Birr`
                        : "Paid ✓",
                    color: order.balanceDue > 0 ? "#dc2626" : "#10b981",
                  },
                ].map(({ label, value, color }) => (
                  <div
                    key={label}
                    className="rounded-[10px] border border-[#f1f5f9] bg-[#f8fafc] p-3.5"
                  >
                    <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                      {label}
                    </p>

                    <p
                      className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-extrabold"
                      style={{ color }}
                    >
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Payment history */}

              <div className="mb-2">
                <p className="mb-2.5 text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                  Payment History
                </p>

                {order.paymentHistory.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {order.paymentHistory.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between rounded-[10px] border border-[#f1f5f9] bg-[#f8fafc] px-4 py-3"
                      >
                        <div>
                          <p className="mb-0.5 text-[0.9375rem] font-semibold text-[#0f172a]">
                            {payment.date} · {payment.time}
                          </p>

                          <p className="text-[0.8125rem] text-[#64748b]">
                            {payment.method} · {payment.note}
                          </p>
                        </div>

                        <span className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-emerald-500">
                          +{payment.amount} Birr
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm italic text-[#94a3b8]">
                    No payments recorded yet.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Footer Actions */}

          <div className="flex shrink-0 items-center justify-between border-t border-[#e2e8f0] bg-white px-8 py-[1.125rem]">
            <button
              onClick={onClose}
              className="cursor-pointer rounded-[11px] border-2 border-[#e2e8f0] bg-white px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-[#64748b]"
            >
              Cancel
            </button>

            <div className="flex gap-2.5">
              {/* Take Payment */}

              <button
                onClick={() => onTakePayment?.(order.id)}
                className="flex cursor-pointer items-center gap-2 rounded-[11px] border-2 border-[#e2e8f0] bg-white px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-[#475569]"
              >
                <DollarSign size={15} /> Take Payment
              </button>

              {/* Pickup */}

              <button
                onClick={() => onPickup?.(order.id)}
                disabled={order.status !== "ready"}
                className={`flex items-center gap-2 rounded-[11px] px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold ${order.status === "ready" ? "cursor-pointer border-2 border-[#e2e8f0] bg-white text-[#475569]" : "cursor-not-allowed border-none bg-[#f1f5f9] text-[#cbd5e1]"}`}
              >
                <Package size={15} /> Pickup
              </button>

              {/* Print Receipt */}

              <button
                onClick={() => setShowPrint(true)}
                className="flex cursor-pointer items-center gap-2 rounded-[11px] border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-5 py-[0.6875rem] font-['Plus_Jakarta_Sans',sans-serif] text-[0.9375rem] font-bold text-white"
              >
                <Printer size={15} /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPrint && (
        <PrintReceipt order={order} onClose={() => setShowPrint(false)} />
      )}
    </>
  );
}
