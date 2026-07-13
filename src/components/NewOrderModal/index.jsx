import { useState, useEffect, useRef } from "react";

import {
  X,
  Search,
  User,
  Phone,
  Plus,
  Trash2,
  ShoppingBag,
  Calendar,
  CheckCircle,
  Printer,
  Package,
  AlertCircle,
  UserCheck,
  Wallet,
  Timer,
} from "lucide-react";

// ── Static data ────────────────────────────────────────────

const EXISTING_CUSTOMERS = [
  { id: "C001", name: "Abebe Kebede", phone: "+251 911 234 567" },

  { id: "C002", name: "Tigist Alemayehu", phone: "+251 922 345 678" },

  { id: "C003", name: "Dawit Haile", phone: "+251 933 456 789" },

  { id: "C005", name: "Yonas Tesfaye", phone: "+251 955 678 901" },

  { id: "C007", name: "Biruk Tadesse", phone: "+251 977 890 123" },
];

const ITEMS = [
  { id: "shirt", label: "Shirt", price: 35 },

  { id: "trouser", label: "Trouser", price: 45 },

  { id: "suit", label: "Suit", price: 120 },

  { id: "dress", label: "Dress", price: 80 },

  { id: "jacket", label: "Jacket", price: 90 },

  { id: "blanket", label: "Blanket", price: 150 },

  { id: "bedsheet", label: "Bed Sheet", price: 100 },

  { id: "curtain", label: "Curtain", price: 130 },

  { id: "towel", label: "Towel", price: 30 },

  { id: "sweater", label: "Sweater", price: 55 },
];

const SERVICES = [
  { id: "wash", label: "Wash & Fold", multiplier: 1.0 },

  { id: "dryclean", label: "Dry Clean", multiplier: 1.5 },

  { id: "iron", label: "Iron Only", multiplier: 0.6 },

  { id: "wash_iron", label: "Wash & Iron", multiplier: 1.2 },
];

const COLOR_PALETTE = [
  { id: "white", label: "White", swatch: "#ffffff", border: "#cbd5e1" },

  { id: "black", label: "Black", swatch: "#0f172a" },

  { id: "gray", label: "Gray", swatch: "#94a3b8" },

  { id: "brown", label: "Brown", swatch: "#92400e" },

  { id: "beige", label: "Beige", swatch: "#d6c5a0" },

  { id: "red", label: "Red", swatch: "#dc2626" },

  { id: "blue", label: "Blue", swatch: "#1d4ed8" },

  { id: "navy", label: "Navy", swatch: "#1e3a8a" },

  { id: "green", label: "Green", swatch: "#16a34a" },

  { id: "yellow", label: "Yellow", swatch: "#facc15" },

  { id: "pink", label: "Pink", swatch: "#ec4899" },

  {
    id: "mixed",
    label: "Mixed",
    swatch:
      "linear-gradient(135deg,#dc2626 25%,#facc15 25%,#facc15 50%,#16a34a 50%,#16a34a 75%,#1d4ed8 75%)",
  },
];

const BANKS = [
  "CBE Birr",
  "Telebirr",
  "Awash Bank",
  "Dashen Bank",
  "Abyssinia Bank",
];

const generateOrderId = () =>
  `LS-${String(Math.floor(Math.random() * 900) + 100)}`;

// ── Payment methods config ─────────────────────────────────

const PAY_METHODS = [
  {
    v: "cash",
    label: "Cash",

    Icon: ({ active }) => (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke={active ? "#1D4771" : "#64748b"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="6" width="20" height="12" rx="2" />

        <circle cx="12" cy="12" r="3" />

        <path d="M6 12h.01M18 12h.01" />
      </svg>
    ),
  },

  {
    v: "bank",
    label: "Bank Transfer",

    Icon: ({ active }) => (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke={active ? "#1D4771" : "#64748b"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9l9-7 9 7" />

        <path d="M5 9v10a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1V9" />

        <line x1="9" y1="9" x2="9" y2="9.01" />

        <line x1="15" y1="9" x2="15" y2="9.01" />
      </svg>
    ),
  },

  {
    v: "half",
    label: "Pay Half",

    Icon: ({ active }) => (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke={active ? "#1D4771" : "#64748b"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="6" width="20" height="12" rx="2" />

        <line x1="12" y1="6" x2="12" y2="18" strokeDasharray="2 2" />

        <circle cx="7" cy="12" r="2" />

        <path d="M15 10h3M15 14h3" />
      </svg>
    ),
  },

  {
    v: "later",
    label: "Pay Later",

    Icon: ({ active }) => (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke={active ? "#1D4771" : "#64748b"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />

        <polyline points="12 7 12 12 15 15" />

        <path d="M16 19l2 2 4-4" strokeWidth="2" />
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

    if (!win) {
      alert("Allow popups and try again.");
      return;
    }

    win.document
      .write(`<!DOCTYPE html><html><head><title>Receipt – ${order.orderId}</title>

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

  // ── Laundry tags — one small tag per individual item ──────

  const handlePrintTags = () => {
    const win = window.open("", "_blank");

    if (!win) {
      alert("Allow popups and try again.");
      return;
    }

    // Expand lines: shirt×3 → 3 separate tags numbered 1/3, 2/3, 3/3

    const tags = [];

    order.lines.forEach((line) => {
      for (let i = 1; i <= line.qty; i++) {
        const colorTxt = line.colorLabel
          ? ` &middot; <b>${line.colorLabel}</b>`
          : "";

        const noteBlock = line.note
          ? `<div class="tnote">! ${line.note}</div>`
          : "";

        tags.push(`

          <div class="tag">

            <div class="tag-top">

              <span class="tid">${order.orderId}</span>

              <span class="tnum">${i}/${line.qty}</span>

            </div>

            <div class="titem">${line.itemLabel}${colorTxt}</div>

            <div class="tsvc">${line.serviceLabel}</div>

            ${noteBlock}

            <div class="tcust">${order.customerName}</div>

          </div>

        `);
      }
    });

    win.document
      .write(`<!DOCTYPE html><html><head><title>Tags – ${order.orderId}</title>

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

        .tnote{font-size:10px;color:#c00;font-style:italic;border-top:1px dotted #fca5a5;padding-top:2px;margin-top:2px;margin-bottom:2px;line-height:1.3}

        .tcust{font-size:10px;color:#666;border-top:1px dashed #ccc;padding-top:2px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

        @media print{body{padding:0}.page{gap:3px}}

      </style>

    </head><body><div class="page">${tags.join("")}</div></body></html>`);

    win.document.close();
    win.focus();

    setTimeout(() => {
      win.print();
      win.close();
    }, 250);
  };

  const now = new Date();

  const dateStr = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const timeStr = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&family=Inter:wght@400;500;600&display=swap');

        @keyframes ppIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}

      `}</style>

      <div className="w-full max-w-[560px] animate-[ppIn_0.25s_ease-out] overflow-hidden rounded-[20px] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.3)]">
        {/* Header */}

        <div className="flex items-center justify-between bg-[#0f172a] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <Printer size={18} color="#54B6C3" />

            <span className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-white">
              Print Preview
            </span>
          </div>

          <button
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-none bg-white/10 text-white"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tag preview strip */}

        <div className="border-b border-[#334155] bg-[#1e293b] px-6 py-3.5">
          <p className="mb-2.5 text-[0.75rem] font-bold uppercase tracking-[0.07em] text-[#54B6C3]">
            🏷️ Laundry Tags — {order.lines.reduce((s, l) => s + l.qty, 0)} total
            pieces
          </p>

          <div className="flex flex-wrap gap-2">
            {order.lines.map((line, li) =>
              Array.from({ length: line.qty }, (_, i) => {
                const lc = COLOR_PALETTE.find((c) => c.id === line.color);

                return (
                  <div
                    key={`${li}-${i}`}
                    className="min-w-[90px] rounded border-[1.5px] border-[#334155] bg-white p-[5px_8px]"
                  >
                    <div className="mb-[3px] flex justify-between border-b border-dashed border-[#cbd5e1] pb-[3px]">
                      <span className="font-['Courier_New',monospace] text-[11px] font-bold text-[#1D4771]">
                        {order.orderId}
                      </span>

                      <span className="font-['Courier_New',monospace] text-[10px] text-[#64748b]">
                        {i + 1}/{line.qty}
                      </span>
                    </div>

                    <div className="font-['Courier_New',monospace] text-[13px] font-bold text-[#0f172a]">
                      {line.itemLabel}

                      {lc && (
                        <span
                          className="ml-1 inline-block h-2 w-2 rounded-full align-middle border border-black/10"
                          style={{
                            background: lc.swatch,
                            borderColor: lc.border || "rgba(0,0,0,0.1)",
                          }}
                        />
                      )}
                    </div>

                    <div className="font-['Courier_New',monospace] text-[10px] text-[#475569]">
                      {line.colorLabel
                        ? `${line.serviceLabel} · ${line.colorLabel}`
                        : line.serviceLabel}
                    </div>

                    {line.note && (
                      <div className="font-['Courier_New',monospace] text-[9px] italic text-[#dc2626]">
                        ! {line.note}
                      </div>
                    )}

                    <div className="mt-[2px] border-t border-dashed border-[#e2e8f0] pt-[2px] font-['Courier_New',monospace] text-[9px] text-[#94a3b8]">
                      {order.customerName}
                    </div>
                  </div>
                );
              }),
            )}
          </div>
        </div>

        {/* Receipt preview */}

        <div className="flex max-h-[42vh] justify-center overflow-y-auto bg-[#f1f5f9] p-5">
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
              <span>{order.orderId}</span>
            </div>

            <div className="mb-[3px] flex justify-between">
              <span>Date:</span>
              <span>{dateStr}</span>
            </div>

            <div className="mb-[3px] flex justify-between">
              <span>Time:</span>
              <span>{timeStr}</span>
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

            {order.lines.map((line, i) => (
              <div key={i} className="mb-1.5">
                <div className="flex justify-between">
                  <span className="font-bold">
                    {line.itemLabel}
                    {line.colorLabel ? ` (${line.colorLabel})` : ""}
                  </span>

                  <span>{line.lineTotal} Birr</span>
                </div>

                <div className="text-[11px] text-[#555]">
                  {line.serviceLabel} × {line.qty} @ {line.unitPrice} Birr
                </div>

                {line.note && (
                  <div className="text-[11px] italic text-[#c00]">
                    ! {line.note}
                  </div>
                )}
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
              <span>Method:</span>
              <span>
                {order.payMethod === "cash"
                  ? "Cash"
                  : order.payMethod === "bank"
                    ? `Bank (${order.selectedBank})`
                    : order.payMethod === "half"
                      ? "Pay Half"
                      : "Pay Later"}
              </span>
            </div>

            <div className="mb-0.5 flex justify-between">
              <span>Paid Now:</span>
              <span className="font-bold">{order.paidNow} Birr</span>
            </div>

            {order.balanceDue > 0 && (
              <div className="flex justify-between font-bold text-[#c00]">
                <span>Balance Due:</span>
                <span>{order.balanceDue} Birr</span>
              </div>
            )}

            {order.change > 0 && (
              <div className="flex justify-between">
                <span>Change:</span>
                <span>{order.change} Birr</span>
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
              <br />
              Please keep this receipt for pickup.
            </div>
          </div>
        </div>

        {/* Footer — two distinct print actions */}

        <div className="flex items-center justify-between border-t border-[#e2e8f0] bg-white px-6 py-4">
          <button
            onClick={handlePrintTags}
            className="flex cursor-pointer items-center gap-2 rounded-[10px] border-2 border-[#e2e8f0] bg-white px-[1.125rem] py-2.5 font-['Inter',sans-serif] text-[0.875rem] font-semibold text-[#475569]"
          >
            🏷️ Print Laundry Tags
          </button>

          <div className="flex gap-2.5">
            <button
              onClick={onClose}
              className="cursor-pointer rounded-[10px] border-2 border-[#e2e8f0] bg-white px-4 py-2.5 font-['Inter',sans-serif] font-semibold text-[#64748b]"
            >
              Close
            </button>

            <button
              onClick={handlePrintReceipt}
              className="flex cursor-pointer items-center gap-2 rounded-[10px] border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-5 py-2.5 font-['Plus_Jakarta_Sans',sans-serif] font-bold text-white"
            >
              <Printer size={15} /> Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Section header helper ─────────────────────────────────

function SectionHead({ icon, text }) {
  return (
    <div className="mb-[1.125rem] flex items-center gap-2">
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#1D4771] to-[#54B6C3]">
        {icon}
      </div>

      <span className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold uppercase tracking-[0.06em] text-[#0f172a]">
        {text}
      </span>
    </div>
  );
}

// ── Form field styling (shared) ────────────────────────────

const FI_CLASS =
  "nfi w-full rounded-[10px] border-[1.5px] border-[#e2e8f0] bg-white py-[0.6875rem] px-3.5 font-['Inter',sans-serif] text-[0.9375rem] outline-none transition-[border-color,box-shadow] duration-200";

// ── Main Modal ─────────────────────────────────────────────

export function NewOrderModal({ isOpen, onClose, onOrderCreated }) {
  const [phoneSearch, setPhoneSearch] = useState("");

  const [searchResult, setSearchResult] = useState(null);

  const [searchDone, setSearchDone] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [newName, setNewName] = useState("");

  const [newPhone, setNewPhone] = useState("");

  const [selectedItem, setSelectedItem] = useState("");

  const [selectedService, setSelectedService] = useState("");

  const [quantity, setQuantity] = useState(1);

  const [lineColor, setLineColor] = useState("");

  const [lineNote, setLineNote] = useState("");

  const [orderLines, setOrderLines] = useState([]);

  const [serviceType, setServiceType] = useState("regular");

  const [pickupDate, setPickupDate] = useState("");

  const [payMethod, setPayMethod] = useState("");

  const [amountReceived, setAmountReceived] = useState("");

  const [selectedBank, setSelectedBank] = useState("");

  const [bankAmount, setBankAmount] = useState("");

  const [halfCustomAmount, setHalfCustomAmount] = useState("");

  const [orderId] = useState(generateOrderId);

  const [created, setCreated] = useState(false);

  const [showPrint, setShowPrint] = useState(false);

  const [printOrder, setPrintOrder] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setPhoneSearch("");
      setSearchResult(null);
      setSearchDone(false);

      setSelectedCustomer(null);
      setNewName("");
      setNewPhone("");

      setSelectedItem("");
      setSelectedService("");
      setQuantity(1);

      setLineColor("");
      setLineNote("");

      setOrderLines([]);
      setServiceType("regular");
      setPickupDate("");

      setPayMethod("");
      setAmountReceived("");
      setSelectedBank("");

      setBankAmount("");
      setHalfCustomAmount("");
      setCreated(false);

      setShowPrint(false);
      setPrintOrder(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const itemData = ITEMS.find((i) => i.id === selectedItem);

  const serviceData = SERVICES.find((s) => s.id === selectedService);

  const unitPrice =
    itemData && serviceData
      ? Math.round(itemData.price * serviceData.multiplier)
      : null;

  const subtotal = orderLines.reduce((s, l) => s + l.lineTotal, 0);

  const total = Math.round(subtotal * (serviceType === "express" ? 1.5 : 1));

  const halfAmount = Math.ceil(total / 2);

  const paidNow = (() => {
    if (payMethod === "cash")
      return Math.min(total, Number(amountReceived) || 0);

    if (payMethod === "bank") return Math.min(total, Number(bankAmount) || 0);

    if (payMethod === "half")
      return halfCustomAmount
        ? Math.min(total, Number(halfCustomAmount))
        : halfAmount;

    if (payMethod === "later") return 0;

    return 0;
  })();

  const balanceDue = Math.max(0, total - paidNow);

  const change =
    payMethod === "cash" && amountReceived
      ? Math.max(0, Number(amountReceived) - total)
      : 0;

  const customerName = selectedCustomer ? selectedCustomer.name : newName;

  const customerPhone = selectedCustomer ? selectedCustomer.phone : newPhone;

  const canCreate = customerName && orderLines.length > 0 && payMethod;

  const handleSearch = () => {
    const q = phoneSearch.replace(/\s/g, "");

    if (!q) return;

    const found = EXISTING_CUSTOMERS.find((c) =>
      c.phone.replace(/\s/g, "").includes(q),
    );

    setSearchResult(found || null);

    setSearchDone(true);
  };

  const handleAddLine = () => {
    if (!itemData || !serviceData || quantity < 1) return;

    const colorData = COLOR_PALETTE.find((c) => c.id === lineColor);

    const colorLabel = colorData ? colorData.label : "";

    const idx = orderLines.findIndex(
      (l) =>
        l.itemId === selectedItem &&
        l.serviceId === selectedService &&
        (l.color || "") === (lineColor || "") &&
        (l.note || "") === (lineNote || ""),
    );

    if (idx >= 0) {
      const u = [...orderLines];

      u[idx] = {
        ...u[idx],
        qty: u[idx].qty + quantity,
        lineTotal: (u[idx].qty + quantity) * unitPrice,
      };

      setOrderLines(u);
    } else {
      setOrderLines([
        ...orderLines,
        {
          id: Date.now(),

          itemId: selectedItem,

          serviceId: selectedService,

          itemLabel: itemData.label,

          serviceLabel: serviceData.label,

          color: lineColor,

          colorLabel,

          note: lineNote,

          qty: quantity,
          unitPrice,

          lineTotal: quantity * unitPrice,
        },
      ]);
    }

    setSelectedItem("");
    setSelectedService("");
    setQuantity(1);

    setLineColor("");
    setLineNote("");
  };

  const buildPrintOrder = () => ({
    orderId,
    customerName,
    customerPhone,
    lines: orderLines,

    subtotal,
    total,
    serviceType,
    pickupDate,
    payMethod,

    selectedBank,
    paidNow,
    balanceDue,
    change,
  });

  const handleCreate = () => {
    if (!canCreate) return;

    setPrintOrder(buildPrintOrder());

    setCreated(true);

    onOrderCreated?.({
      id: orderId,
      customer: customerName,
      phone: customerPhone,
      items: orderLines.length,
      total,
      status: "new",
      pickupDate,
      payMethod,
      paidNow,
      balanceDue,
    });
  };

  const handlePrintDirect = () => {
    if (!canCreate) return;

    setPrintOrder(buildPrintOrder());

    setShowPrint(true);
  };

  // ── Success screen ─────────────────────────────────────────

  if (created)
    return (
      <>
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-md">
          <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800&family=Inter:wght@400;500;600&display=swap'); @keyframes popIn{from{opacity:0;transform:scale(0.9)}to{opacity:1;transform:scale(1)}}`}</style>

          <div className="w-full max-w-[420px] animate-[popIn_0.3s_ease-out] rounded-3xl bg-white p-10 text-center shadow-[0_24px_64px_rgba(0,0,0,0.2)]">
            <div className="mx-auto mb-[1.375rem] flex h-[68px] w-[68px] items-center justify-center rounded-full bg-gradient-to-br from-[#1D4771] to-[#54B6C3]">
              <CheckCircle size={34} color="white" />
            </div>

            <h2 className="mb-2 font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-extrabold text-[#0f172a]">
              Order Created!
            </h2>

            <p className="mb-1 text-[#64748b]">
              Order <strong className="text-[#1D4771]">{orderId}</strong>
            </p>

            <p className="mb-0.5 text-[1.125rem] font-bold text-[#0f172a]">
              {customerName}
            </p>

            <p className="mb-3 text-sm text-[#94a3b8]">
              {total.toLocaleString()} Birr · {orderLines.length} items
            </p>

            {balanceDue > 0 && (
              <div className="mb-3 inline-flex items-center rounded-full bg-[#fef2f2] px-3.5 py-1.5">
                <span className="text-[0.8125rem] font-bold text-red-600">
                  Balance due: {balanceDue.toLocaleString()} Birr
                </span>
              </div>
            )}

            <div className="my-[1.125rem] h-px bg-[#f1f5f9]" />

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 cursor-pointer rounded-xl border-2 border-[#e2e8f0] bg-white px-3 py-3 font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-[#64748b]"
              >
                Close
              </button>

              <button
                onClick={() => setShowPrint(true)}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-3 py-3 font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-white"
              >
                <Printer size={16} /> Print
              </button>
            </div>
          </div>
        </div>

        {showPrint && printOrder && (
          <PrintPreview
            order={printOrder}
            onClose={() => setShowPrint(false)}
          />
        )}
      </>
    );

  // ── Main modal ─────────────────────────────────────────────

  return (
    <>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-md">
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

        <div className="flex max-h-[92vh] w-full max-w-[880px] animate-[modalIn_0.28s_ease-out] flex-col overflow-hidden rounded-3xl bg-[#f8fafc] shadow-[0_24px_64px_rgba(0,0,0,0.2)]">
          {/* Header */}

          <div className="flex shrink-0 items-center justify-between bg-gradient-to-br from-[#1D4771] to-[#0f3355] px-8 py-[1.375rem]">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(84,182,195,0.2)]">
                <Package size={20} color="#54B6C3" />
              </div>

              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-extrabold text-white">
                  New Order
                </h2>

                <p className="mt-0.5 text-[0.8125rem] text-white/45">
                  ID: {orderId}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border-none bg-white/10 text-white hover:bg-white/20"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}

          <div className="flex flex-1 flex-col gap-[1.125rem] overflow-y-auto px-8 py-6">
            {/* 1 — Customer */}

            <div className="rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
              <SectionHead
                icon={<User size={14} color="white" />}
                text="Customer"
              />

              <div className="mb-3.5 flex gap-3">
                <div className="flex-1">
                  <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    Search by phone
                  </label>

                  <div className="relative">
                    <Phone
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]"
                    />

                    <input
                      className={`${FI_CLASS} pl-10`}
                      placeholder="+251 9XX XXX XXX"
                      value={phoneSearch}
                      onChange={(e) => {
                        setPhoneSearch(e.target.value);
                        setSearchDone(false);
                        setSearchResult(null);
                        if (selectedCustomer) setSelectedCustomer(null);
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    />
                  </div>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={handleSearch}
                    className="flex cursor-pointer items-center gap-1.5 rounded-[10px] border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-white"
                  >
                    <Search size={15} /> Search
                  </button>
                </div>
              </div>

              {searchDone && (
                <div className="mb-3.5">
                  {searchResult ? (
                    <div
                      className={`flex items-center gap-3 rounded-[10px] border-[1.5px] px-4 py-3.5 ${selectedCustomer ? "border-[#86efac] bg-[#f0fdf4]" : "border-[#fde68a] bg-[#fffbeb]"}`}
                    >
                      <UserCheck
                        size={18}
                        className={`shrink-0 ${selectedCustomer ? "text-emerald-600" : "text-amber-600"}`}
                      />

                      <div className="flex-1">
                        <p
                          className={`text-[0.9375rem] font-bold ${selectedCustomer ? "text-emerald-700" : "text-amber-700"}`}
                        >
                          {searchResult.name}
                        </p>

                        <p
                          className={`text-[0.8125rem] ${selectedCustomer ? "text-emerald-600" : "text-amber-600"}`}
                        >
                          {searchResult.phone}
                          {selectedCustomer ? " · Selected ✓" : ""}
                        </p>
                      </div>

                      {!selectedCustomer ? (
                        <button
                          onClick={() => setSelectedCustomer(searchResult)}
                          className="cursor-pointer rounded-lg border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-4 py-2 font-['Inter',sans-serif] text-[0.8125rem] font-semibold text-white"
                        >
                          Select
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedCustomer(null);
                            setSearchDone(false);
                            setPhoneSearch("");
                          }}
                          className="cursor-pointer border-none bg-transparent text-[0.8125rem] font-semibold text-[#64748b]"
                        >
                          Change
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-[10px] border-[1.5px] border-[#fecaca] bg-[#fef2f2] px-4 py-3">
                      <AlertCircle
                        size={15}
                        className="shrink-0 text-red-600"
                      />

                      <p className="text-sm text-[#991b1b]">
                        No customer found — fill in details below.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {!selectedCustomer && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      className={FI_CLASS}
                      placeholder="Customer name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      className={FI_CLASS}
                      placeholder="+251 9XX XXX XXX"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 2 — Add Items */}

            <div className="rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
              <SectionHead
                icon={<ShoppingBag size={14} color="white" />}
                text="Add Items"
              />

              <div className="grid grid-cols-[1fr_1fr_80px_auto] items-end gap-3">
                <div>
                  <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    Item
                  </label>

                  <select
                    className={`${FI_CLASS} nsel`}
                    value={selectedItem}
                    onChange={(e) => setSelectedItem(e.target.value)}
                  >
                    <option value="">Select item…</option>
                    {ITEMS.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    Service
                  </label>

                  <select
                    className={`${FI_CLASS} nsel`}
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                  >
                    <option value="">Select service…</option>
                    {SERVICES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    Qty
                  </label>
                  <input
                    className={`${FI_CLASS} text-center`}
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, Number(e.target.value)))
                    }
                  />
                </div>

                <button
                  className="nadd"
                  onClick={handleAddLine}
                  disabled={!selectedItem || !selectedService}
                >
                  <Plus size={15} /> Add
                </button>
              </div>

              {unitPrice !== null && (
                <div className="mt-3 rounded-lg border border-[rgba(84,182,195,0.2)] bg-[rgba(84,182,195,0.08)] p-2 px-3.5">
                  <p className="text-sm text-[#0f172a]">
                    Unit price:{" "}
                    <strong className="font-['Plus_Jakarta_Sans',sans-serif] text-[#1D4771]">
                      {unitPrice} Birr
                    </strong>
                    {quantity > 1 && (
                      <span className="text-[#64748b]">
                        {" "}
                        × {quantity} ={" "}
                        <strong className="text-[#1D4771]">
                          {unitPrice * quantity} Birr
                        </strong>
                      </span>
                    )}
                  </p>
                </div>
              )}

              {/* Color + Condition */}

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-[1fr_1.4fr]">
                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-[0.8125rem] font-semibold text-[#475569]">
                    <span>Color</span>

                    <span className="text-xs font-normal text-[#94a3b8]">
                      (optional)
                    </span>
                  </label>

                  <div className="flex flex-wrap gap-2">
                    {COLOR_PALETTE.map((c) => {
                      const active = lineColor === c.id;

                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setLineColor(active ? "" : c.id)}
                          className={`group flex cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] py-1 pl-1 pr-3 text-xs font-semibold transition-all duration-150 ${active ? "border-[#1D4771] bg-[rgba(29,71,113,0.06)] text-[#1D4771]" : "border-[#e2e8f0] bg-white text-[#475569] hover:border-[#94a3b8]"}`}
                          title={c.label}
                        >
                          <span
                            className="block h-4 w-4 rounded-full border border-black/10"
                            style={{
                              background: c.swatch,
                              borderColor: c.border || "rgba(0,0,0,0.1)",
                            }}
                          />

                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-[0.8125rem] font-semibold text-[#475569]">
                    <AlertCircle size={13} className="text-amber-500" />

                    <span>Special Details</span>

                    <span className="text-xs font-normal text-[#94a3b8]">
                      (e.g. hole, stain, torn, fading)
                    </span>
                  </label>

                  <textarea
                    className={`${FI_CLASS} min-h-[68px] resize-y`}
                    placeholder="Note anything wrong with the garment before washing…"
                    value={lineNote}
                    onChange={(e) => setLineNote(e.target.value)}
                    rows={2}
                  />
                </div>
              </div>
            </div>

            {/* 3 — Order Summary */}

            {orderLines.length > 0 && (
              <div className="rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
                <SectionHead
                  icon={<Package size={14} color="white" />}
                  text="Current Order"
                />

                <div className="mb-[1.125rem] overflow-hidden rounded-xl border border-[#f1f5f9]">
                  <div className="grid grid-cols-[1.2fr_1fr_50px_70px_80px_32px] gap-2 border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-[0.625rem]">
                    {["Item", "Service", "Qty", "Unit", "Total", ""].map(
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

                  {orderLines.map((line) => {
                    const lc = COLOR_PALETTE.find((c) => c.id === line.color);

                    return (
                      <div
                        key={line.id}
                        className="nrow border-b border-[#f1f5f9] transition-colors duration-150"
                      >
                        <div className="grid grid-cols-[1.2fr_1fr_50px_70px_80px_32px] items-center gap-2 px-4 py-3.5">
                          <span className="text-[0.9375rem] font-semibold text-[#0f172a]">
                            {line.itemLabel}

                            {lc && (
                              <span className="ml-1.5 inline-flex items-center gap-1 align-middle text-[0.6875rem] font-bold uppercase tracking-[0.05em] text-[#64748b]">
                                <span
                                  className="block h-2.5 w-2.5 rounded-full border border-black/10"
                                  style={{
                                    background: lc.swatch,
                                    borderColor: lc.border || "rgba(0,0,0,0.1)",
                                  }}
                                />

                                {lc.label}
                              </span>
                            )}
                          </span>

                          <span className="text-sm text-[#64748b]">
                            {line.serviceLabel}
                          </span>

                          <span className="text-[#475569]">{line.qty}</span>

                          <span className="text-sm text-[#64748b]">
                            {line.unitPrice}
                          </span>

                          <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.9375rem] font-bold text-emerald-500">
                            {line.lineTotal}
                          </span>

                          <button
                            onClick={() =>
                              setOrderLines(
                                orderLines.filter((l) => l.id !== line.id),
                              )
                            }
                            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#fee2e2] bg-[#fef2f2] text-red-600"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                        {line.note && (
                          <div className="flex items-start gap-1.5 px-4 pb-3 -mt-1 text-[0.75rem] text-amber-700">
                            <AlertCircle
                              size={12}
                              className="mt-0.5 shrink-0"
                            />

                            <span className="italic">{line.note}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mb-[1.125rem]">
                  <label className="mb-2.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    Service Type
                  </label>

                  <div className="flex gap-2.5">
                    {[
                      {
                        v: "regular",
                        label: "Regular",
                        sub: "Standard turnaround",
                      },
                      {
                        v: "express",
                        label: "Express",
                        sub: "1.5× price · priority",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.v}
                        onClick={() => setServiceType(opt.v)}
                        className={`stype${serviceType === opt.v ? " on" : ""}`}
                      >
                        {opt.label}
                        <br />
                        <span className="text-xs font-normal opacity-70">
                          {opt.sub}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-[#f8fafc] p-4">
                  <div className="mb-2 flex justify-between">
                    <span className="text-[#64748b]">Subtotal</span>
                    <span className="font-semibold text-[#334155]">
                      {subtotal.toLocaleString()} Birr
                    </span>
                  </div>

                  {serviceType === "express" && (
                    <div className="mb-2 flex justify-between">
                      <span className="text-amber-500">
                        Express surcharge (×1.5)
                      </span>
                      <span className="font-semibold text-amber-500">
                        +{(total - subtotal).toLocaleString()} Birr
                      </span>
                    </div>
                  )}

                  <div className="my-3 h-px bg-[#e2e8f0]" />

                  <div className="flex items-center justify-between">
                    <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.0625rem] font-bold text-[#0f172a]">
                      Total
                    </span>

                    <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.375rem] font-extrabold text-[#1D4771]">
                      {total.toLocaleString()} Birr
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 4 — Pickup Date */}

            {orderLines.length > 0 && (
              <div className="rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
                <SectionHead
                  icon={<Calendar size={14} color="white" />}
                  text="Pickup Date"
                />

                <div className="max-w-[260px]">
                  <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    Expected Pickup
                  </label>

                  <input
                    className={FI_CLASS}
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>
            )}

            {/* 5 — Payment */}

            {orderLines.length > 0 && (
              <div className="rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
                <SectionHead
                  icon={<Wallet size={14} color="white" />}
                  text="Payment"
                />

                <div className="mb-[1.125rem] flex gap-2.5">
                  {PAY_METHODS.map((pm) => (
                    <div
                      key={pm.v}
                      className={`npay${payMethod === pm.v ? " on" : ""}`}
                      onClick={() => setPayMethod(pm.v)}
                    >
                      <div className="mb-2 flex justify-center">
                        <pm.Icon active={payMethod === pm.v} />
                      </div>

                      <p
                        className={`whitespace-nowrap font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold ${payMethod === pm.v ? "text-[#1D4771]" : "text-[#475569]"}`}
                      >
                        {pm.label}
                      </p>
                    </div>
                  ))}
                </div>

                {payMethod === "cash" && (
                  <div className="grid grid-cols-2 gap-3.5 rounded-xl bg-[#f8fafc] p-[1.125rem]">
                    <div>
                      <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                        Amount Received
                      </label>
                      <input
                        className={FI_CLASS}
                        type="number"
                        placeholder="0"
                        value={amountReceived}
                        onChange={(e) => setAmountReceived(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                        Change to Give
                      </label>

                      <div
                        className={`flex items-center rounded-[10px] border-[1.5px] py-[0.6875rem] px-3.5 font-['Plus_Jakarta_Sans',sans-serif] text-[1.0625rem] font-bold ${change > 0 ? "border-[#86efac] bg-[#f0fdf4] text-emerald-600" : "border-[#e2e8f0] bg-[#f8fafc] text-[#94a3b8]"}`}
                      >
                        {amountReceived
                          ? `${change.toLocaleString()} Birr`
                          : "—"}
                      </div>
                    </div>
                  </div>
                )}

                {payMethod === "bank" && (
                  <div className="grid grid-cols-2 gap-3.5 rounded-xl bg-[#f8fafc] p-[1.125rem]">
                    <div>
                      <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                        Bank / Service
                      </label>

                      <select
                        className={`${FI_CLASS} nsel`}
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                      >
                        <option value="">Choose bank…</option>
                        {BANKS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                        Amount Paid
                      </label>
                      <input
                        className={FI_CLASS}
                        type="number"
                        placeholder="0"
                        value={bankAmount}
                        onChange={(e) => setBankAmount(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {payMethod === "half" && (
                  <div className="rounded-xl bg-[#f8fafc] p-[1.125rem]">
                    <div className="mb-4 grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                          Amount to Pay Now
                        </label>

                        <input
                          className={FI_CLASS}
                          type="number"
                          placeholder={`Default: ${halfAmount}`}
                          value={halfCustomAmount}
                          onChange={(e) => setHalfCustomAmount(e.target.value)}
                        />

                        <p className="mt-[0.3rem] text-xs text-[#94a3b8]">
                          Leave blank to use half ({halfAmount} Birr)
                        </p>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                          Balance Due After
                        </label>

                        <div className="flex items-center rounded-[10px] border-[1.5px] border-[#fecaca] bg-[#fef2f2] py-[0.6875rem] px-3.5 font-['Plus_Jakarta_Sans',sans-serif] text-[1.0625rem] font-bold text-red-600">
                          {balanceDue.toLocaleString()} Birr
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-[10px] border border-[#e2e8f0] bg-white px-4 py-3">
                      <span className="text-sm text-[#64748b]">Paying now</span>

                      <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.0625rem] font-bold text-emerald-500">
                        {paidNow.toLocaleString()} Birr
                      </span>
                    </div>
                  </div>
                )}

                {payMethod === "later" && (
                  <div className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-[#fde68a] bg-[#fffbeb] p-4">
                    <Timer size={18} className="shrink-0 text-amber-600" />

                    <div>
                      <p className="text-[0.9375rem] font-semibold text-[#92400e]">
                        Full amount due on pickup
                      </p>

                      <p className="text-sm text-[#b45309]">
                        <strong>{total.toLocaleString()} Birr</strong> will be
                        added to the customer's balance.
                      </p>
                    </div>
                  </div>
                )}

                {payMethod && total > 0 && (
                  <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    <div className="rounded-[10px] border border-[rgba(16,185,129,0.2)] bg-[rgba(16,185,129,0.07)] px-4 py-3">
                      <p className="mb-0.5 text-xs font-bold uppercase tracking-[0.05em] text-emerald-600">
                        Paid Now
                      </p>

                      <p className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-extrabold text-emerald-500">
                        {paidNow.toLocaleString()} Birr
                      </p>
                    </div>

                    <div
                      className={`rounded-[10px] border px-4 py-3 ${balanceDue > 0 ? "border-[rgba(239,68,68,0.2)] bg-[rgba(239,68,68,0.07)]" : "border-[rgba(16,185,129,0.2)] bg-[rgba(16,185,129,0.07)]"}`}
                    >
                      <p
                        className={`mb-0.5 text-xs font-bold uppercase tracking-[0.05em] ${balanceDue > 0 ? "text-red-600" : "text-emerald-600"}`}
                      >
                        Balance Due
                      </p>

                      <p
                        className={`font-['Plus_Jakarta_Sans',sans-serif] text-xl font-extrabold ${balanceDue > 0 ? "text-red-500" : "text-emerald-500"}`}
                      >
                        {balanceDue.toLocaleString()} Birr
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}

          <div className="flex shrink-0 items-center justify-between border-t border-[#e2e8f0] bg-white px-8 py-[1.125rem]">
            <p className="text-sm text-[#94a3b8]">
              {orderLines.length > 0 ? (
                <>
                  <strong className="text-[#0f172a]">
                    {orderLines.length}
                  </strong>{" "}
                  items ·{" "}
                  <strong className="text-[#1D4771]">
                    {total.toLocaleString()} Birr
                  </strong>
                </>
              ) : (
                "No items added yet"
              )}
            </p>

            <div className="flex gap-2.5">
              <button
                onClick={onClose}
                className="cursor-pointer rounded-[11px] border-2 border-[#e2e8f0] bg-white px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-[#64748b]"
              >
                Cancel
              </button>

              <button
                onClick={handlePrintDirect}
                disabled={!canCreate}
                className={`flex items-center gap-1.5 rounded-[11px] px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold ${canCreate ? "cursor-pointer border-2 border-[#e2e8f0] bg-white text-[#475569]" : "cursor-not-allowed border-2 border-[#e2e8f0] bg-[#f8fafc] text-[#cbd5e1]"}`}
              >
                <Printer size={15} /> Print
              </button>

              <button
                onClick={handleCreate}
                disabled={!canCreate}
                className={`flex items-center gap-2 rounded-[11px] px-6 py-[0.6875rem] font-['Plus_Jakarta_Sans',sans-serif] text-[0.9375rem] font-bold transition-all duration-200 ${canCreate ? "cursor-pointer border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] text-white" : "cursor-not-allowed border-none bg-[#e2e8f0] text-[#94a3b8]"}`}
              >
                <CheckCircle size={15} /> Create Order · {orderId}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPrint && printOrder && (
        <PrintPreview order={printOrder} onClose={() => setShowPrint(false)} />
      )}
    </>
  );
}
