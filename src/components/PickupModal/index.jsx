import { useState, useRef } from "react";

import {
  X,
  Search,
  Phone,
  Hash,
  CheckCircle,
  Clock,
  Waves,
  Package,
  User,
  CreditCard,
  Printer,
  ArrowLeft,
  AlertTriangle,
  Banknote,
  Building2,
  Timer,
  ChevronRight,
  RotateCcw,
  BadgeCheck,
} from "lucide-react";

// ── Mock order data ────────────────────────────────────────

const MOCK_ORDERS = [
  {
    id: "LS-007",
    customerId: "C001",
    customerName: "Abebe Kebede",

    customerPhone: "+251 911 234 567",
    status: "ready",

    items: [
      {
        itemLabel: "Shirt",
        serviceLabel: "Wash & Fold",
        qty: 3,
        unitPrice: 35,
        lineTotal: 105,
      },

      {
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

    payMethod: "half",
    serviceType: "regular",
    createdDate: "Feb 10, 2026",
    pickupDate: "Feb 17, 2026",
  },

  {
    id: "LS-003",
    customerId: "C002",
    customerName: "Tigist Alemayehu",

    customerPhone: "+251 922 345 678",
    status: "washing",

    items: [
      {
        itemLabel: "Dress",
        serviceLabel: "Dry Clean",
        qty: 2,
        unitPrice: 120,
        lineTotal: 240,
      },
    ],

    subtotal: 240,
    total: 240,
    paidNow: 0,
    balanceDue: 240,

    payMethod: "later",
    serviceType: "regular",
    createdDate: "Feb 12, 2026",
    pickupDate: "Feb 18, 2026",
  },

  {
    id: "LS-004",
    customerId: "C003",
    customerName: "Dawit Haile",

    customerPhone: "+251 933 456 789",
    status: "new",

    items: [
      {
        itemLabel: "Suit",
        serviceLabel: "Dry Clean",
        qty: 1,
        unitPrice: 180,
        lineTotal: 180,
      },
    ],

    subtotal: 180,
    total: 180,
    paidNow: 180,
    balanceDue: 0,

    payMethod: "cash",
    serviceType: "regular",
    createdDate: "Feb 16, 2026",
    pickupDate: "Feb 19, 2026",
  },

  {
    id: "LS-009",
    customerId: "C005",
    customerName: "Yonas Tesfaye",

    customerPhone: "+251 955 678 901",
    status: "ready",

    items: [
      {
        itemLabel: "Blanket",
        serviceLabel: "Wash & Fold",
        qty: 2,
        unitPrice: 150,
        lineTotal: 300,
      },

      {
        itemLabel: "Curtain",
        serviceLabel: "Wash & Iron",
        qty: 2,
        unitPrice: 156,
        lineTotal: 312,
      },
    ],

    subtotal: 612,
    total: 918,
    paidNow: 458,
    balanceDue: 460,

    payMethod: "half",
    serviceType: "express",
    createdDate: "Feb 17, 2026",
    pickupDate: "Feb 17, 2026",
  },

  {
    id: "LS-011",
    customerId: "C007",
    customerName: "Biruk Tadesse",

    customerPhone: "+251 977 890 123",
    status: "ready",

    items: [
      {
        itemLabel: "Jacket",
        serviceLabel: "Dry Clean",
        qty: 1,
        unitPrice: 135,
        lineTotal: 135,
      },
    ],

    subtotal: 135,
    total: 135,
    paidNow: 135,
    balanceDue: 0,

    payMethod: "cash",
    serviceType: "regular",
    createdDate: "Feb 13, 2026",
    pickupDate: "Feb 17, 2026",
  },

  {
    id: "LS-014",
    customerId: "C009",
    customerName: "Kedir Hussain",

    customerPhone: "+251 999 012 345",
    status: "washing",

    items: [
      {
        itemLabel: "Bed Sheet",
        serviceLabel: "Wash & Fold",
        qty: 2,
        unitPrice: 100,
        lineTotal: 200,
      },
    ],

    subtotal: 200,
    total: 200,
    paidNow: 50,
    balanceDue: 150,

    payMethod: "half",
    serviceType: "regular",
    createdDate: "Feb 14, 2026",
    pickupDate: "Feb 18, 2026",
  },
];

const BANKS = [
  "CBE Birr",
  "Telebirr",
  "Awash Bank",
  "Dashen Bank",
  "Abyssinia Bank",
];

// ── Status helpers ─────────────────────────────────────────

const STATUS_META = {
  ready: {
    label: "Ready",
    color: "#065f46",
    bg: "#d1fae5",
    border: "#6ee7b7",
    Icon: CheckCircle,
  },

  washing: {
    label: "Washing",
    color: "#92400e",
    bg: "#fef3c7",
    border: "#fcd34d",
    Icon: Waves,
  },

  new: {
    label: "Received",
    color: "#1e40af",
    bg: "#dbeafe",
    border: "#93c5fd",
    Icon: Package,
  },

  delivered: {
    label: "Delivered",
    color: "#475569",
    bg: "#f1f5f9",
    border: "#cbd5e1",
    Icon: BadgeCheck,
  },

  canceled: {
    label: "Canceled",
    color: "#991b1b",
    bg: "#fee2e2",
    border: "#fca5a5",
    Icon: X,
  },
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

    win.document.close();
    win.focus();
    win.print();
    win.close();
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
    <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <div className="w-full max-w-[500px] overflow-hidden rounded-[20px] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.3)] animate-[ppIn_0.22s_ease-out]">
        <div className="flex items-center justify-between bg-[#0f172a] px-6 py-[1.125rem]">
          <div className="flex items-center gap-2.5">
            <Printer size={17} color="#54B6C3" />

            <span className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-white">
              Pickup Receipt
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
            ref={ref}
            className="w-[300px] bg-white p-4 font-['Courier_New',monospace] text-[12.5px] leading-[1.55] shadow-[0_2px_12px_rgba(0,0,0,0.1)]"
          >
            {/* Header */}

            <div className="mb-2.5 text-center">
              <div className="mb-0.5 text-[21px] font-bold tracking-[3px]">
                NILE WASH
              </div>

              <div className="text-[11px] text-[#555]">
                Laundry & Dry Cleaning
              </div>

              <div className="text-[11px] text-[#555]">
                Bole, Addis Ababa · +251 911 000 000
              </div>
            </div>

            <div className="mb-2 text-center">
              <div className="inline-block border-[3px] border-double border-black px-3 py-1 text-[12px] font-bold tracking-[2px]">
                PICKUP RECEIPT
              </div>
            </div>

            <div className="my-2 border-t border-dashed border-black" />

            <div className="mb-[3px] flex justify-between">
              <span className="font-bold">Order ID:</span>
              <span>{order.id}</span>
            </div>

            <div className="mb-[3px] flex justify-between">
              <span>Pickup Date:</span>
              <span>{dateStr}</span>
            </div>

            <div className="mb-[3px] flex justify-between">
              <span>Time:</span>
              <span>{timeStr}</span>
            </div>

            <div className="my-2 border-t border-dashed border-black" />

            <div className="mb-[3px] font-bold">Customer:</div>

            <div className="mb-0.5">{order.customerName}</div>

            <div className="text-[11px] text-[#444]">{order.customerPhone}</div>

            <div className="my-2 border-t border-dashed border-black" />

            <div className="mb-1.5 font-bold">Items Collected:</div>

            {order.items.map((item, i) => (
              <div key={i} className="mb-1.5">
                <div className="flex justify-between">
                  <span className="font-bold">{item.itemLabel}</span>

                  <span>{item.lineTotal} Birr</span>
                </div>

                <div className="text-[11px] text-[#555]">
                  {item.serviceLabel} × {item.qty}
                </div>
              </div>
            ))}

            <div className="my-2 border-t border-dashed border-black" />

            <div className="flex justify-between text-[14px] font-bold">
              <span>ORDER TOTAL:</span>
              <span>{order.total} Birr</span>
            </div>

            <div className="mt-[3px] flex justify-between">
              <span>Previously Paid:</span>
              <span>{order.paidNow} Birr</span>
            </div>

            {order.finalPayment > 0 && (
              <div className="mt-[3px] flex justify-between">
                <span>Paid at Pickup:</span>
                <span>{order.finalPayment} Birr</span>
              </div>
            )}

            <div
              className="mt-[3px] flex justify-between font-bold"
              style={{ color: order.finalBalanceDue > 0 ? "#c00" : "#000" }}
            >
              <span>Balance Due:</span>
              <span>{order.finalBalanceDue} Birr</span>
            </div>

            <div className="my-2 border-t border-dashed border-black" />

            <div className="text-center text-[11px] text-[#555]">
              Thank you for choosing Nile Wash!
              <br />
              See you next time 🙏
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-[#e2e8f0] px-6 py-4">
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

// ── Main PickupModal ───────────────────────────────────────

export function PickupModal({ isOpen, onClose }) {
  const [screen, setScreen] = useState("search"); // search | main | done

  const [query, setQuery] = useState("");

  const [queryType, setQueryType] = useState("phone"); // phone | id

  const [results, setResults] = useState(null);

  const [selectedOrder, setSelectedOrder] = useState(null);

  // Payment for balance due

  const [payMethod, setPayMethod] = useState("");

  const [cashReceived, setCashReceived] = useState("");

  const [selectedBank, setSelectedBank] = useState("");

  const [bankAmount, setBankAmount] = useState("");

  // Print

  const [showReceipt, setShowReceipt] = useState(false);

  const resetAll = () => {
    setScreen("search");
    setQuery("");
    setResults(null);

    setSelectedOrder(null);
    setPayMethod("");
    setCashReceived("");

    setSelectedBank("");
    setBankAmount("");
    setShowReceipt(false);
  };

  if (!isOpen) return null;

  // ── Search logic ─────────────────────────────────────────

  const handleSearch = () => {
    const q = query.trim();

    if (!q) return;

    if (queryType === "id") {
      const found = MOCK_ORDERS.find(
        (o) => o.id.toLowerCase() === q.toLowerCase(),
      );

      setResults(found ? [found] : []);
    } else {
      const found = MOCK_ORDERS.filter(
        (o) =>
          o.customerPhone.replace(/\s/g, "").includes(q.replace(/\s/g, "")) ||
          o.customerName.toLowerCase().includes(q.toLowerCase()),
      );

      // Sort: ready first

      found.sort((a, b) => {
        const rank = {
          ready: 0,
          washing: 1,
          new: 2,
          delivered: 3,
          canceled: 4,
        };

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
    if (payMethod === "cash")
      return Math.min(balanceDue, Number(cashReceived) || 0);

    if (payMethod === "bank")
      return Math.min(balanceDue, Number(bankAmount) || 0);

    if (!payMethod) return 0;

    return 0;
  })();

  const cashChange =
    payMethod === "cash" && cashReceived
      ? Math.max(0, Number(cashReceived) - balanceDue)
      : 0;

  const finalBalanceDue = Math.max(0, balanceDue - finalPayment);

  // Block complete if there's a balance due but no payment has been entered/confirmed

  const paymentSatisfied = (() => {
    if (balanceDue === 0) return true;

    if (payMethod === "cash") return Number(cashReceived) >= balanceDue;

    if (payMethod === "bank") return Number(bankAmount) > 0;

    return false;
  })();

  const canComplete = !!selectedOrder && paymentSatisfied;

  const handleComplete = () => setScreen("done");

  return (
    <>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-md">
        <style>{`

          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');

          @keyframes modIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}

          @keyframes fadeSlide{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:translateX(0)}}

          @keyframes ppIn{from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)}}

          .pfi:focus{border-color:#54B6C3!important;box-shadow:0 0 0 3px rgba(84,182,195,0.12)!important}

          .psel{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 0.75rem center;padding-right:2.25rem!important}

        `}</style>

        <div
          className={`flex w-full max-h-[92vh] flex-col overflow-hidden rounded-3xl bg-[#f8fafc] shadow-[0_24px_64px_rgba(0,0,0,0.2)] animate-[modIn_0.28s_ease-out] transition-[max-width] duration-300 ease-in-out ${screen === "search" ? "max-w-[640px]" : "max-w-[780px]"}`}
        >
          {/* Header */}

          <div className="flex shrink-0 items-center justify-between bg-gradient-to-br from-[#1D4771] to-[#0f3355] px-8 py-[1.375rem]">
            <div className="flex items-center gap-3.5">
              {screen === "main" && (
                <button
                  onClick={() => {
                    setScreen("search");
                    setSelectedOrder(null);
                    setPayMethod("");
                    setCashReceived("");
                    setBankAmount("");
                  }}
                  className="mr-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-none bg-white/12 text-white hover:bg-white/20"
                >
                  <ArrowLeft size={16} />
                </button>
              )}

              <div className="flex h-[38px] w-[38px] items-center justify-center rounded-[11px] bg-[rgba(84,182,195,0.2)]">
                <Package size={19} color="#54B6C3" />
              </div>

              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.1875rem] font-extrabold text-white">
                  {screen === "search"
                    ? "Schedule Pickup"
                    : screen === "done"
                      ? "Pickup Complete"
                      : `Pickup — ${selectedOrder?.id}`}
                </h2>

                <p className="mt-px text-[0.8125rem] text-white/45">
                  {screen === "search"
                    ? "Search by phone or order ID"
                    : screen === "done"
                      ? "Order marked as delivered"
                      : `${selectedOrder?.customerName}`}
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

          {/* ══ SEARCH SCREEN ══════════════════════════════════ */}

          {screen === "search" && (
            <div className="flex-1 animate-[fadeSlide_0.22s_ease-out] overflow-y-auto px-8 py-7">
              {/* Toggle: phone vs order ID */}

              <div className="mb-5 flex gap-2 rounded-xl bg-[#e2e8f0] p-1">
                {[
                  {
                    v: "phone",
                    icon: <Phone size={14} />,
                    label: "Phone / Name",
                  },
                  { v: "id", icon: <Hash size={14} />, label: "Order ID" },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    onClick={() => {
                      setQueryType(opt.v);
                      setQuery("");
                      setResults(null);
                    }}
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-none px-3.5 py-2.5 font-['Inter',sans-serif] text-sm font-semibold transition-all duration-150 ${queryType === opt.v ? "bg-white text-[#1D4771] shadow-[0_1px_4px_rgba(0,0,0,0.08)]" : "bg-transparent text-[#64748b] shadow-none"}`}
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Search input */}

              <div className="mb-6 flex gap-3">
                <div className="relative flex-1">
                  <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]">
                    {queryType === "phone" ? (
                      <Phone size={16} />
                    ) : (
                      <Hash size={16} />
                    )}
                  </div>

                  <input
                    className="pfi w-full rounded-[10px] border-[1.5px] border-[#e2e8f0] bg-white py-[0.6875rem] pl-10 pr-3.5 font-['Inter',sans-serif] text-[0.9375rem] outline-none transition-[border-color,box-shadow] duration-200"
                    placeholder={
                      queryType === "phone"
                        ? "+251 9XX XXX XXX or name…"
                        : "e.g. LS-007"
                    }
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  />
                </div>

                <button
                  onClick={handleSearch}
                  className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-[10px] border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-[1.375rem] py-0 font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-white"
                >
                  <Search size={16} /> Search
                </button>
              </div>

              {/* Results */}

              {results === null && (
                <div className="px-4 py-12 text-center text-[#94a3b8]">
                  <Package
                    size={44}
                    className="mx-auto mb-4 block opacity-25"
                  />

                  <p className="text-[0.9375rem]">
                    Enter a phone number, name, or order ID to search
                  </p>
                </div>
              )}

              {results !== null && results.length === 0 && (
                <div className="px-4 py-8 text-center">
                  <AlertTriangle
                    size={38}
                    className="mx-auto mb-3.5 block text-amber-500"
                  />

                  <p className="mb-1.5 font-bold text-[#0f172a]">
                    No orders found
                  </p>

                  <p className="text-sm text-[#94a3b8]">
                    Try a different phone number or order ID
                  </p>
                </div>
              )}

              {results !== null && results.length > 0 && (
                <div className="flex flex-col gap-3">
                  {results.map((order) => {
                    const s = sm(order.status);

                    const SIcon = s.Icon;

                    const isReady = order.status === "ready";

                    return (
                      <div
                        key={order.id}
                        onClick={() => handleSelectOrder(order)}
                        className={`order-card flex cursor-pointer items-center gap-3.5 rounded-[14px] border-2 border-[#e2e8f0] bg-white px-[1.125rem] py-4 transition-all duration-200 hover:-translate-y-px hover:border-[#1D4771] hover:shadow-[0_4px_16px_rgba(29,71,113,0.12)] ${isReady ? "!border-[#6ee7b7] bg-gradient-to-br from-[rgba(209,250,229,0.3)] to-white hover:!border-emerald-500 hover:shadow-[0_4px_16px_rgba(16,185,129,0.18)]" : ""}`}
                      >
                        {/* Status icon */}

                        <div
                          className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[13px]"
                          style={{
                            background: s.bg,
                            border: `1.5px solid ${s.border}`,
                          }}
                        >
                          <SIcon size={20} style={{ color: s.color }} />
                        </div>

                        {/* Info */}

                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex items-center gap-2">
                            <span className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-[#0f172a]">
                              {order.id}
                            </span>

                            <span
                              className="rounded-full px-2.5 py-[0.2rem] text-[0.6875rem] font-bold uppercase tracking-[0.05em]"
                              style={{ background: s.bg, color: s.color }}
                            >
                              {s.label}
                            </span>

                            {isReady && (
                              <span className="rounded-full bg-[#1D4771] px-2.5 py-[0.2rem] text-[0.6875rem] font-bold uppercase tracking-[0.05em] text-white">
                                PICKUP NOW
                              </span>
                            )}
                          </div>

                          <p className="mb-0.5 text-[0.9375rem] text-[#475569]">
                            {order.customerName} · {order.customerPhone}
                          </p>

                          <p className="text-[0.8125rem] text-[#94a3b8]">
                            {order.items.length} items ·{" "}
                            {order.total.toLocaleString()} Birr
                            {order.balanceDue > 0
                              ? ` · Owes ${order.balanceDue} Birr`
                              : ""}
                          </p>
                        </div>

                        <ChevronRight
                          size={18}
                          className="shrink-0 text-[#94a3b8]"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ══ MAIN PICKUP SCREEN ═════════════════════════════ */}

          {screen === "main" && selectedOrder && (
            <div className="flex animate-[fadeSlide_0.22s_ease-out] flex-1 flex-col gap-[1.125rem] overflow-y-auto px-8 py-6">
              {/* Customer + Order info */}

              <div className="rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
                <SectionHead
                  icon={<User size={13} color="white" />}
                  text="Customer & Order"
                />

                <div className="grid grid-cols-2 gap-3.5">
                  {[
                    { label: "Customer", value: selectedOrder.customerName },

                    { label: "Phone", value: selectedOrder.customerPhone },

                    { label: "Order ID", value: selectedOrder.id },

                    { label: "Created", value: selectedOrder.createdDate },

                    {
                      label: "Expected Pickup",
                      value: selectedOrder.pickupDate,
                    },

                    {
                      label: "Service Type",
                      value:
                        selectedOrder.serviceType === "express"
                          ? "⚡ Express"
                          : "Regular",
                    },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="mb-0.5 text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                        {label}
                      </p>

                      <p className="text-[0.9375rem] font-semibold text-[#0f172a]">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Status badge */}

                <div className="mt-4 border-t border-[#f1f5f9] pt-4">
                  {(() => {
                    const s = sm(selectedOrder.status);
                    const SIcon = s.Icon;
                    return (
                      <div
                        className="inline-flex items-center gap-2 rounded-[10px] px-4 py-2"
                        style={{
                          background: s.bg,
                          border: `1.5px solid ${s.border}`,
                        }}
                      >
                        <SIcon size={16} style={{ color: s.color }} />

                        <span
                          className="text-[0.9375rem] font-bold"
                          style={{ color: s.color }}
                        >
                          Status: {s.label}
                        </span>

                        {selectedOrder.status !== "ready" && (
                          <span
                            className="text-[0.8125rem] opacity-80"
                            style={{ color: s.color }}
                          >
                            · Not yet ready for pickup
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Items checklist */}

              <div className="rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
                <SectionHead
                  icon={<Package size={13} color="white" />}
                  text="Items to Hand Over"
                />

                <div className="flex flex-col gap-2">
                  {selectedOrder.items.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3.5 rounded-[10px] border border-[#f1f5f9] bg-[#f8fafc] px-4 py-3.5"
                    >
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-[#1D4771] to-[#54B6C3]">
                        <CheckCircle size={14} color="white" />
                      </div>

                      <div className="flex-1">
                        <p className="text-[0.9375rem] font-bold text-[#0f172a]">
                          {item.itemLabel}{" "}
                          <span className="font-normal text-[#64748b]">
                            × {item.qty}
                          </span>
                        </p>

                        <p className="text-[0.8125rem] text-[#94a3b8]">
                          {item.serviceLabel}
                        </p>
                      </div>

                      <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.9375rem] font-bold text-emerald-500">
                        {item.lineTotal} Birr
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment summary */}

              <div className="rounded-2xl border border-[#e2e8f0] bg-white p-[1.375rem]">
                <SectionHead
                  icon={<CreditCard size={13} color="white" />}
                  text="Payment"
                />

                <div
                  className={`mb-0 grid grid-cols-3 gap-3 ${balanceDue > 0 ? "mb-[1.125rem]" : ""}`}
                >
                  {[
                    {
                      label: "Order Total",
                      value: `${selectedOrder.total.toLocaleString()} Birr`,
                      color: "#0f172a",
                    },

                    {
                      label: "Already Paid",
                      value: `${selectedOrder.paidNow.toLocaleString()} Birr`,
                      color: "#10b981",
                    },

                    {
                      label: "Balance Due",
                      value:
                        balanceDue > 0
                          ? `${balanceDue.toLocaleString()} Birr`
                          : "Paid ✓",
                      color: balanceDue > 0 ? "#dc2626" : "#10b981",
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

                {/* Collect remaining payment if due */}

                {balanceDue > 0 && (
                  <div>
                    <p className="mb-2.5 text-[0.8125rem] font-bold text-[#334155]">
                      Collect remaining payment:
                    </p>

                    <div className="mb-3.5 flex gap-2.5">
                      {[
                        {
                          v: "cash",
                          label: "Cash",
                          icon: <Banknote size={20} />,
                        },

                        {
                          v: "bank",
                          label: "Bank",
                          icon: <Building2 size={20} />,
                        },
                      ].map((opt) => (
                        <div
                          key={opt.v}
                          onClick={() => setPayMethod(opt.v)}
                          className={`flex-1 cursor-pointer rounded-xl border-2 px-3.5 py-3.5 text-center transition-all duration-150 ${payMethod === opt.v ? "border-[#1D4771] bg-[rgba(29,71,113,0.05)]" : "border-[#e2e8f0] bg-white hover:border-[#94a3b8]"}`}
                        >
                          <div
                            className={`mb-1.5 flex justify-center ${payMethod === opt.v ? "text-[#1D4771]" : "text-[#64748b]"}`}
                          >
                            {opt.icon}
                          </div>

                          <p
                            className={`font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold ${payMethod === opt.v ? "text-[#1D4771]" : "text-[#475569]"}`}
                          >
                            {opt.label}
                          </p>
                        </div>
                      ))}
                    </div>

                    {payMethod === "cash" && (
                      <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#f8fafc] p-4">
                        <div>
                          <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                            Cash Received
                          </label>

                          <input
                            className="pfi w-full rounded-[10px] border-[1.5px] border-[#e2e8f0] bg-white py-[0.6875rem] px-3.5 font-['Inter',sans-serif] text-[0.9375rem] outline-none transition-[border-color,box-shadow] duration-200"
                            type="number"
                            placeholder="0"
                            value={cashReceived}
                            onChange={(e) => setCashReceived(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                            Change to Give
                          </label>

                          <div
                            className={`flex items-center rounded-[10px] border-[1.5px] px-3.5 py-[0.6875rem] font-['Plus_Jakarta_Sans',sans-serif] text-[1.0625rem] font-bold ${cashChange > 0 ? "border-[#86efac] bg-[#f0fdf4] text-emerald-600" : "border-[#e2e8f0] bg-[#f8fafc] text-[#94a3b8]"}`}
                          >
                            {cashReceived
                              ? `${cashChange.toLocaleString()} Birr`
                              : "—"}
                          </div>
                        </div>
                      </div>
                    )}

                    {payMethod === "bank" && (
                      <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#f8fafc] p-4">
                        <div>
                          <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                            Bank / Service
                          </label>

                          <select
                            className="pfi psel w-full rounded-[10px] border-[1.5px] border-[#e2e8f0] bg-white py-[0.6875rem] px-3.5 font-['Inter',sans-serif] text-[0.9375rem] outline-none transition-[border-color,box-shadow] duration-200"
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
                            className="pfi w-full rounded-[10px] border-[1.5px] border-[#e2e8f0] bg-white py-[0.6875rem] px-3.5 font-['Inter',sans-serif] text-[0.9375rem] outline-none transition-[border-color,box-shadow] duration-200"
                            type="number"
                            placeholder="0"
                            value={bankAmount}
                            onChange={(e) => setBankAmount(e.target.value)}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Receipt info note */}

              <div className="flex items-center gap-2.5 rounded-xl border border-[rgba(84,182,195,0.25)] bg-[rgba(84,182,195,0.08)] px-[1.125rem] py-3.5">
                <Printer size={16} className="shrink-0 text-[#54B6C3]" />

                <p className="text-sm text-[#334155]">
                  A final receipt will be printed when the pickup is completed.
                </p>
              </div>
            </div>
          )}

          {/* ══ DONE SCREEN ════════════════════════════════════ */}

          {screen === "done" && selectedOrder && (
            <div className="flex animate-[fadeSlide_0.22s_ease-out] flex-1 items-center justify-center px-8 py-10">
              <div className="max-w-[380px] text-center">
                <div className="mx-auto mb-6 flex h-[76px] w-[76px] items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-[0_8px_24px_rgba(16,185,129,0.3)]">
                  <CheckCircle size={38} color="white" />
                </div>

                <h3 className="mb-2 font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-extrabold text-[#0f172a]">
                  Pickup Complete!
                </h3>

                <p className="mb-1 text-[#64748b]">
                  Order{" "}
                  <strong className="text-[#1D4771]">{selectedOrder.id}</strong>{" "}
                  handed to
                </p>

                <p className="mb-1 text-[1.125rem] font-bold text-[#0f172a]">
                  {selectedOrder.customerName}
                </p>

                {finalBalanceDue > 0 && (
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#fef2f2] px-3.5 py-1.5">
                    <span className="text-[0.8125rem] font-bold text-red-600">
                      Still owes: {finalBalanceDue.toLocaleString()} Birr
                    </span>
                  </div>
                )}

                {finalBalanceDue === 0 && (
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#f0fdf4] px-3.5 py-1.5">
                    <span className="text-[0.8125rem] font-bold text-emerald-600">
                      Fully Paid ✓
                    </span>
                  </div>
                )}

                <p className="mb-8 text-sm text-[#94a3b8]">
                  Status updated to Delivered
                </p>

                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => setShowReceipt(true)}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-5 py-3 font-['Plus_Jakarta_Sans',sans-serif] font-bold text-white"
                  >
                    <Printer size={16} /> Print Receipt
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}

          <div className="flex shrink-0 items-center justify-between border-t border-[#e2e8f0] bg-white px-8 py-[1.125rem]">
            <button
              onClick={onClose}
              className="cursor-pointer rounded-[11px] border-2 border-[#e2e8f0] bg-white px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-[#64748b]"
            >
              Cancel
            </button>

            {screen === "search" && (
              <div className="text-[0.8125rem] text-[#94a3b8]">
                Select an order to continue
              </div>
            )}

            {screen === "main" && (
              <div className="flex items-center gap-3.5">
                {!canComplete && balanceDue > 0 && (
                  <p className="text-[0.8125rem] font-semibold text-red-600">
                    Collect {balanceDue.toLocaleString()} Birr before completing
                  </p>
                )}

                <button
                  onClick={handleComplete}
                  disabled={!canComplete}
                  className={`flex cursor-pointer items-center gap-2 rounded-[11px] border-none px-6 py-[0.6875rem] font-['Plus_Jakarta_Sans',sans-serif] text-[0.9375rem] font-bold ${canComplete ? "cursor-pointer bg-gradient-to-br from-emerald-500 to-emerald-600 text-white" : "cursor-not-allowed bg-[#e2e8f0] text-[#94a3b8]"}`}
                >
                  <CheckCircle size={16} /> Complete Pickup
                </button>
              </div>
            )}

            {screen === "done" && (
              <button
                onClick={resetAll}
                className="flex cursor-pointer items-center gap-2 rounded-[11px] border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-5 py-[0.6875rem] font-['Plus_Jakarta_Sans',sans-serif] text-[0.9375rem] font-bold text-white"
              >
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

// Section header helper component

function SectionHead({ icon, text }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <div className="flex h-[26px] w-[26px] items-center justify-center rounded-md bg-gradient-to-br from-[#1D4771] to-[#54B6C3]">
        {icon}
      </div>

      <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.8125rem] font-bold uppercase tracking-[0.07em] text-[#0f172a]">
        {text}
      </span>
    </div>
  );
}
