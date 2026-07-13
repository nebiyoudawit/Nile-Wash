import { useState } from "react";
import {
  X,
  Search,
  Phone,
  Hash,
  CheckCircle,
  Waves,
  Package,
  CreditCard,
  DollarSign,
  ArrowLeft,
  AlertTriangle,
  ChevronRight,
  BadgeCheck,
} from "lucide-react";

const MOCK_ORDERS = [
  {
    id: "LS-007",
    customerId: "C001",
    customerName: "Abebe Kebede",
    customerPhone: "+251 911 234 567",
    status: "ready",
    items: 5,
    total: 241,
    paidNow: 61,
    balanceDue: 180,
    createdDate: "Feb 10, 2026",
    pickupDate: "Feb 17, 2026",
  },
  {
    id: "LS-003",
    customerId: "C002",
    customerName: "Tigist Alemayehu",
    customerPhone: "+251 922 345 678",
    status: "washing",
    items: 2,
    total: 240,
    paidNow: 0,
    balanceDue: 240,
    createdDate: "Feb 12, 2026",
    pickupDate: "Feb 18, 2026",
  },
  {
    id: "LS-004",
    customerId: "C003",
    customerName: "Dawit Haile",
    customerPhone: "+251 933 456 789",
    status: "new",
    items: 1,
    total: 180,
    paidNow: 180,
    balanceDue: 0,
    createdDate: "Feb 16, 2026",
    pickupDate: "Feb 19, 2026",
  },
  {
    id: "LS-009",
    customerId: "C005",
    customerName: "Yonas Tesfaye",
    customerPhone: "+251 955 678 901",
    status: "ready",
    items: 4,
    total: 918,
    paidNow: 458,
    balanceDue: 460,
    createdDate: "Feb 17, 2026",
    pickupDate: "Feb 17, 2026",
  },
  {
    id: "LS-011",
    customerId: "C007",
    customerName: "Biruk Tadesse",
    customerPhone: "+251 977 890 123",
    status: "ready",
    items: 1,
    total: 135,
    paidNow: 135,
    balanceDue: 0,
    createdDate: "Feb 13, 2026",
    pickupDate: "Feb 17, 2026",
  },
  {
    id: "LS-014",
    customerId: "C009",
    customerName: "Kedir Hussain",
    customerPhone: "+251 999 012 345",
    status: "washing",
    items: 2,
    total: 200,
    paidNow: 50,
    balanceDue: 150,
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

// Status colors as Tailwind arbitrary classes
const STATUS_META = {
  ready: {
    label: "Ready",
    bg: "bg-[#d1fae5]",
    text: "text-[#065f46]",
    border: "border-[#6ee7b7]",
  },
  washing: {
    label: "Washing",
    bg: "bg-[#fef3c7]",
    text: "text-[#92400e]",
    border: "border-[#fcd34d]",
  },
  new: {
    label: "Received",
    bg: "bg-[#dbeafe]",
    text: "text-[#1e40af]",
    border: "border-[#93c5fd]",
  },
  delivered: {
    label: "Delivered",
    bg: "bg-[#f1f5f9]",
    text: "text-[#475569]",
    border: "border-[#cbd5e1]",
  },
  canceled: {
    label: "Canceled",
    bg: "bg-[#fee2e2]",
    text: "text-[#991b1b]",
    border: "border-[#fca5a5]",
  },
};

const STATUS_ICON = {
  ready: CheckCircle,
  washing: Waves,
  new: Package,
  delivered: BadgeCheck,
  canceled: X,
};

const sm = (s) => STATUS_META[s] || STATUS_META.new;
const smIcon = (s) => STATUS_ICON[s] || STATUS_ICON.new;

// Reusable exact-pixel utility classes for inputs
const inputBase =
  "w-full py-[0.6875rem] px-[0.875rem] border-[1.5px] border-slate-200 rounded-[10px] " +
  "text-[0.9375rem] font-['Inter',sans-serif] bg-white outline-none transition-[border-color,box-shadow] duration-200 " +
  "focus:border-[#54B6C3] focus:shadow-[0_0_0_3px_rgba(84,182,195,0.12)] box-border";

export function TakePaymentModal({ isOpen, onClose }) {
  const [screen, setScreen] = useState("search");
  const [query, setQuery] = useState("");
  const [queryType, setQueryType] = useState("phone");
  const [results, setResults] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [payMethod, setPayMethod] = useState("");
  const [cashReceived, setCashReceived] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const [bankAmount, setBankAmount] = useState("");

  const resetAll = () => {
    setScreen("search");
    setQuery("");
    setResults(null);
    setSelectedOrder(null);
    setPayMethod("");
    setCashReceived("");
    setSelectedBank("");
    setBankAmount("");
  };

  if (!isOpen) return null;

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
      found.sort((a, b) => b.balanceDue - a.balanceDue);
      setResults(found);
    }
  };

  const handleSelectOrder = (order) => {
    setSelectedOrder(order);
    setScreen("main");
  };

  const balanceDue = selectedOrder?.balanceDue ?? 0;
  const paymentAmount =
    payMethod === "cash"
      ? Math.min(balanceDue, Number(cashReceived) || 0)
      : payMethod === "bank"
        ? Math.min(balanceDue, Number(bankAmount) || 0)
        : 0;
  const cashChange =
    payMethod === "cash" && cashReceived
      ? Math.max(0, Number(cashReceived) - balanceDue)
      : 0;
  const newBalanceDue = Math.max(0, balanceDue - paymentAmount);
  const canRecord = selectedOrder && payMethod && paymentAmount > 0;

  const handleRecord = () => {
    if (canRecord) setScreen("done");
  };

  const SectionHead = ({ icon, text }) => (
    <div className="flex items-center gap-2 mb-4">
      <div className="w-[26px] h-[26px] rounded-[7px] bg-[linear-gradient(135deg,#1D4771,#54B6C3)] flex items-center justify-center">
        {icon}
      </div>
      <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[0.8125rem] text-slate-900 uppercase tracking-[0.07em]">
        {text}
      </span>
    </div>
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] p-4 backdrop-blur-[6px]"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        @keyframes modIn     { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeSlide { from { opacity:0; transform:translateX(12px); } to { opacity:1; transform:translateX(0); } }
        @keyframes popIn     { from { opacity:0; transform:scale(0.92); } to { opacity:1; transform:scale(1); } }
      `}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-slate-50 rounded-[24px] w-full max-h-[92vh] flex flex-col animate-[modIn_0.28s_ease-out] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.2)] transition-[max-width] duration-300 ease-out ${
          screen === "search" ? "max-w-[640px]" : "max-w-[720px]"
        }`}
      >
        {/* Header */}
        <div className="py-[1.375rem] px-8 flex justify-between items-center flex-shrink-0 bg-[linear-gradient(135deg,#1D4771,#0f3355)]">
          <div className="flex items-center gap-[0.875rem]">
            {screen === "main" && (
              <button
                onClick={() => {
                  setScreen("search");
                  setSelectedOrder(null);
                  setPayMethod("");
                  setCashReceived("");
                  setBankAmount("");
                }}
                className="w-8 h-8 rounded-lg border-none flex items-center justify-center mr-1 text-white cursor-pointer bg-[rgba(255,255,255,0.12)]"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <div className="w-[38px] h-[38px] rounded-[11px] bg-[rgba(84,182,195,0.2)] flex items-center justify-center">
              <DollarSign size={19} color="#54B6C3" />
            </div>
            <div>
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-[1.1875rem] text-white">
                {screen === "search"
                  ? "Take Payment"
                  : screen === "done"
                    ? "Payment Recorded"
                    : `Payment — ${selectedOrder?.id}`}
              </h2>
              <p className="text-[0.8125rem] text-[rgba(255,255,255,0.45)] mt-[0.1rem]">
                {screen === "search"
                  ? "Search by phone or order ID"
                  : screen === "done"
                    ? "Balance updated"
                    : selectedOrder?.customerName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-[34px] h-[34px] rounded-[9px] border-none flex items-center justify-center text-white cursor-pointer bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.2)] transition-colors"
          >
            <X size={17} />
          </button>
        </div>

        {/* ══ SEARCH SCREEN ══ */}
        {screen === "search" && (
          <div className="flex-1 overflow-y-auto py-[1.75rem] px-8 animate-[fadeSlide_0.22s_ease-out]">
            {/* Toggle */}
            <div className="flex gap-2 mb-[1.25rem] bg-slate-200 rounded-xl p-1">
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
                  className={`flex-1 py-[0.625rem] px-[0.875rem] rounded-[9px] border-none font-semibold text-[0.875rem] cursor-pointer flex items-center justify-center gap-[0.375rem] transition-all duration-150 font-['Inter',sans-serif] ${
                    queryType === opt.v
                      ? "bg-white text-[#1D4771] shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                      : "bg-transparent text-slate-500"
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Search input + button */}
            <div className="flex gap-3 mb-6">
              <div className="flex-1 relative">
                {queryType === "phone" ? (
                  <Phone
                    size={16}
                    className="absolute left-[0.875rem] top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                ) : (
                  <Hash
                    size={16}
                    className="absolute left-[0.875rem] top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                )}
                <input
                  className={`${inputBase} pl-10`}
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
                className="px-[1.375rem] py-0 text-white border-none rounded-[10px] font-semibold text-[0.9375rem] cursor-pointer flex items-center gap-2 font-['Inter',sans-serif] whitespace-nowrap bg-[linear-gradient(135deg,#1D4771,#54B6C3)]"
              >
                <Search size={16} /> Search
              </button>
            </div>

            {/* Results: empty */}
            {results === null && (
              <div className="text-center py-12 px-4 text-slate-400">
                <DollarSign
                  size={44}
                  className="mx-auto mb-4 opacity-25 block"
                />
                <p className="text-[0.9375rem]">
                  Enter a phone number, name, or order ID to search
                </p>
              </div>
            )}

            {/* Results: no match */}
            {results !== null && results.length === 0 && (
              <div className="text-center py-8 px-4">
                <AlertTriangle
                  size={38}
                  className="mx-auto mb-3 text-amber-500 block"
                />
                <p className="font-bold text-slate-900 mb-1.5">
                  No order found
                </p>
                <p className="text-slate-400 text-sm">
                  Try a different phone number or order ID
                </p>
              </div>
            )}

            {/* Results: matched */}
            {results !== null && results.length > 0 && (
              <div className="flex flex-col gap-3">
                {results.map((order) => {
                  const s = sm(order.status);
                  const SIcon = smIcon(order.status);
                  const hasDue = order.balanceDue > 0;
                  return (
                    <div
                      key={order.id}
                      onClick={() => handleSelectOrder(order)}
                      className={`border-2 rounded-[14px] py-4 px-[1.125rem] cursor-pointer transition-all duration-200 flex items-center gap-[0.875rem] ${
                        hasDue
                          ? "border-[#fcd34d] hover:border-[#f59e0b] hover:shadow-[0_4px_16px_rgba(245,158,11,0.18)] hover:-translate-y-px bg-[linear-gradient(135deg,rgba(254,243,199,0.25),rgba(255,255,255,1))]"
                          : "border-slate-200 hover:border-[#1D4771] hover:shadow-[0_4px_16px_rgba(29,71,113,0.12)] hover:-translate-y-px bg-white"
                      }`}
                    >
                      <div
                        className={`w-[46px] h-[46px] rounded-[13px] border-[1.5px] flex items-center justify-center flex-shrink-0 ${s.bg} ${s.border}`}
                      >
                        <SIcon size={20} className={s.text} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 text-base">
                            {order.id}
                          </span>
                          <span
                            className={`px-[0.625rem] py-[0.2rem] rounded-[100px] text-[0.6875rem] font-bold uppercase tracking-[0.05em] ${s.bg} ${s.text}`}
                          >
                            {s.label}
                          </span>
                          {hasDue ? (
                            <span className="px-[0.625rem] py-[0.2rem] rounded-[100px] text-[0.6875rem] font-bold uppercase tracking-[0.05em] bg-amber-100 text-amber-700">
                              OWES {order.balanceDue} Birr
                            </span>
                          ) : (
                            <span className="px-[0.625rem] py-[0.2rem] rounded-[100px] text-[0.6875rem] font-bold uppercase tracking-[0.05em] bg-emerald-100 text-emerald-700">
                              PAID ✓
                            </span>
                          )}
                        </div>
                        <p className="text-slate-600 text-[0.9375rem] mb-[0.125rem]">
                          {order.customerName} · {order.customerPhone}
                        </p>
                        <p className="text-slate-400 text-[0.8125rem]">
                          {order.items} items · Total:{" "}
                          {order.total.toLocaleString()} Birr · Paid:{" "}
                          {order.paidNow.toLocaleString()} Birr
                        </p>
                      </div>

                      <ChevronRight
                        size={18}
                        className="text-slate-400 flex-shrink-0"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ══ MAIN PAYMENT SCREEN ══ */}
        {screen === "main" && selectedOrder && (
          <div className="flex-1 overflow-y-auto py-6 px-8 flex flex-col gap-[1.125rem] animate-[fadeSlide_0.22s_ease-out]">
            {/* Order details card */}
            <div className="bg-white rounded-2xl p-[1.375rem] border border-slate-200">
              <SectionHead
                icon={<Package size={13} color="white" />}
                text="Order Details"
              />
              <div className="grid grid-cols-2 gap-[0.875rem] mb-4">
                {[
                  { label: "Customer", value: selectedOrder.customerName },
                  { label: "Phone", value: selectedOrder.customerPhone },
                  { label: "Order ID", value: selectedOrder.id },
                  {
                    label: "Status",
                    value: (() => {
                      const s = sm(selectedOrder.status);
                      return (
                        <span
                          className={`px-[0.625rem] py-[0.2rem] rounded-[100px] text-xs font-bold uppercase tracking-[0.04em] ${s.bg} ${s.text}`}
                        >
                          {s.label}
                        </span>
                      );
                    })(),
                  },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.06em] mb-[0.2rem]">
                      {label}
                    </p>
                    <div className="font-semibold text-slate-900 text-[0.9375rem]">
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Payment summary boxes */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    label: "Order Total",
                    value: `${selectedOrder.total.toLocaleString()} Birr`,
                    color: "text-slate-900",
                  },
                  {
                    label: "Already Paid",
                    value: `${selectedOrder.paidNow.toLocaleString()} Birr`,
                    color: "text-emerald-500",
                  },
                  {
                    label: "Balance Due",
                    value:
                      balanceDue > 0
                        ? `${balanceDue.toLocaleString()} Birr`
                        : "Paid ✓",
                    color:
                      balanceDue > 0 ? "text-rose-600" : "text-emerald-500",
                  },
                ].map(({ label, value, color }) => (
                  <div
                    key={label}
                    className="p-[0.875rem] bg-slate-50 rounded-[10px] border border-slate-100"
                  >
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.06em] mb-[0.3rem]">
                      {label}
                    </p>
                    <p
                      className={`font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-lg ${color}`}
                    >
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment section */}
            {balanceDue > 0 && (
              <div className="bg-white rounded-2xl p-[1.375rem] border border-slate-200">
                <SectionHead
                  icon={<CreditCard size={13} color="white" />}
                  text="Record Payment"
                />

                {/* Method selector */}
                <div className="flex gap-[0.625rem] mb-[1.125rem]">
                  {[
                    {
                      v: "cash",
                      label: "Cash",
                      icon: (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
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
                      label: "Bank",
                      icon: (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 9l9-7 9 7" />
                          <path d="M5 9v10a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1V9" />
                        </svg>
                      ),
                    },
                  ].map((opt) => (
                    <div
                      key={opt.v}
                      onClick={() => setPayMethod(opt.v)}
                      className={`flex-1 border-2 rounded-xl p-[0.875rem] cursor-pointer transition-all duration-150 text-center ${
                        payMethod === opt.v
                          ? "border-[#1D4771] bg-[rgba(29,71,113,0.05)]"
                          : "border-slate-200 hover:border-slate-400 bg-white"
                      }`}
                    >
                      <div
                        className={`flex justify-center mb-[0.375rem] ${payMethod === opt.v ? "text-[#1D4771]" : "text-slate-500"}`}
                      >
                        {opt.icon}
                      </div>
                      <p
                        className={`font-bold text-sm font-['Plus_Jakarta_Sans',sans-serif] ${payMethod === opt.v ? "text-[#1D4771]" : "text-slate-600"}`}
                      >
                        {opt.label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Cash */}
                {payMethod === "cash" && (
                  <div className="grid grid-cols-2 gap-3 p-[1.125rem] bg-slate-50 rounded-xl">
                    <div>
                      <label className="block text-[0.8125rem] font-semibold text-slate-600 mb-[0.375rem]">
                        Cash Received
                      </label>
                      <input
                        className={inputBase}
                        type="number"
                        placeholder="0"
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                      />
                      <p className="text-xs text-slate-400 mt-[0.3rem]">
                        Max: {balanceDue.toLocaleString()} Birr
                      </p>
                    </div>
                    <div>
                      <label className="block text-[0.8125rem] font-semibold text-slate-600 mb-[0.375rem]">
                        Change to Give
                      </label>
                      <div
                        className={`w-full py-[0.6875rem] px-[0.875rem] rounded-[10px] font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[1.0625rem] flex items-center border-[1.5px] box-border ${
                          cashChange > 0
                            ? "bg-emerald-50 text-emerald-600 border-[#86efac]"
                            : "bg-slate-50 text-slate-400 border-slate-200"
                        }`}
                      >
                        {cashReceived
                          ? `${cashChange.toLocaleString()} Birr`
                          : "—"}
                      </div>
                    </div>
                  </div>
                )}

                {/* Bank */}
                {payMethod === "bank" && (
                  <div className="grid grid-cols-2 gap-3 p-[1.125rem] bg-slate-50 rounded-xl">
                    <div>
                      <label className="block text-[0.8125rem] font-semibold text-slate-600 mb-[0.375rem]">
                        Bank / Service
                      </label>
                      <select
                        className={`${inputBase} appearance-none bg-no-repeat pr-9`}
                        style={{
                          backgroundImage:
                            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
                          backgroundPosition: "right 0.75rem center",
                        }}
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
                      <label className="block text-[0.8125rem] font-semibold text-slate-600 mb-[0.375rem]">
                        Amount Paid
                      </label>
                      <input
                        className={inputBase}
                        type="number"
                        placeholder="0"
                        value={bankAmount}
                        onChange={(e) => setBankAmount(e.target.value)}
                      />
                      <p className="text-xs text-slate-400 mt-[0.3rem]">
                        Max: {balanceDue.toLocaleString()} Birr
                      </p>
                    </div>
                  </div>
                )}

                {/* Payment summary preview */}
                {payMethod && paymentAmount > 0 && (
                  <div className="mt-4 py-4 px-5 rounded-xl border-[1.5px] border-[rgba(16,185,129,0.2)] bg-[linear-gradient(135deg,rgba(16,185,129,0.08),rgba(16,185,129,0.03))]">
                    <div className="flex justify-between mb-2">
                      <span className="text-emerald-600 font-semibold text-sm">
                        Payment Amount
                      </span>
                      <span className="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-emerald-500 text-xl">
                        {paymentAmount.toLocaleString()} Birr
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 text-sm">
                        New Balance Due
                      </span>
                      <span
                        className={`font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[1.0625rem] ${
                          newBalanceDue > 0
                            ? "text-rose-600"
                            : "text-emerald-500"
                        }`}
                      >
                        {newBalanceDue.toLocaleString()} Birr
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Already paid note */}
            {balanceDue === 0 && (
              <div className="py-4 px-5 bg-emerald-50 rounded-xl border-[1.5px] border-[#86efac] flex items-center gap-[0.625rem]">
                <CheckCircle
                  size={18}
                  className="text-emerald-600 flex-shrink-0"
                />
                <div>
                  <p className="text-[0.9375rem] text-emerald-700 font-semibold">
                    Order Fully Paid
                  </p>
                  <p className="text-sm text-emerald-600">
                    This order has no outstanding balance.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══ DONE SCREEN ══ */}
        {screen === "done" && selectedOrder && (
          <div className="flex-1 flex items-center justify-center py-10 px-8 animate-[popIn_0.22s_ease-out]">
            <div className="text-center max-w-[380px]">
              <div className="w-[76px] h-[76px] rounded-full bg-[linear-gradient(135deg,#10b981,#059669)] flex items-center justify-center mx-auto mb-6 shadow-[0_8px_24px_rgba(16,185,129,0.3)]">
                <CheckCircle size={38} color="white" />
              </div>
              <h3 className="font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-2xl text-slate-900 mb-2">
                Payment Recorded!
              </h3>
              <p className="text-slate-500 mb-1">
                Payment of{" "}
                <strong className="text-emerald-500">
                  {paymentAmount.toLocaleString()} Birr
                </strong>{" "}
                recorded for
              </p>
              <p className="font-bold text-slate-900 text-lg mb-1">
                {selectedOrder.customerName}
              </p>
              <p className="text-slate-400 text-sm mb-2">
                Order {selectedOrder.id}
              </p>
              {newBalanceDue > 0 ? (
                <div className="inline-flex items-center gap-[0.375rem] py-[0.375rem] px-[0.875rem] bg-amber-100 rounded-[100px] mb-2">
                  <span className="text-[0.8125rem] font-bold text-amber-700">
                    Remaining: {newBalanceDue.toLocaleString()} Birr
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-[0.375rem] py-[0.375rem] px-[0.875rem] bg-emerald-50 rounded-[100px] mb-2">
                  <span className="text-[0.8125rem] font-bold text-emerald-600">
                    Fully Paid ✓
                  </span>
                </div>
              )}
              <p className="text-slate-500 text-[0.8125rem] mt-4">
                Payment method:{" "}
                {payMethod === "cash" ? "Cash" : `Bank (${selectedBank})`}
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="py-[1.125rem] px-8 bg-white border-t border-slate-200 flex justify-between items-center flex-shrink-0">
          <button
            onClick={onClose}
            className="py-[0.6875rem] px-[1.125rem] rounded-[11px] border-2 border-slate-200 bg-white text-slate-500 font-semibold text-[0.9375rem] cursor-pointer font-['Inter',sans-serif] hover:bg-slate-50 transition-colors duration-150"
          >
            Cancel
          </button>

          {screen === "search" && (
            <div className="text-slate-400 text-[0.8125rem]">
              Select an order to continue
            </div>
          )}

          {screen === "main" && balanceDue > 0 && (
            <div className="flex items-center gap-[0.875rem]">
              {!canRecord && (
                <p className="text-[0.8125rem] text-amber-500 font-semibold">
                  ⚠️ Enter payment details
                </p>
              )}
              <button
                onClick={handleRecord}
                disabled={!canRecord}
                className={`py-[0.6875rem] px-6 rounded-[11px] border-none font-bold text-[0.9375rem] flex items-center gap-2 font-['Plus_Jakarta_Sans',sans-serif] ${
                  canRecord
                    ? "bg-[linear-gradient(135deg,#10b981,#059669)] text-white cursor-pointer"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                <CheckCircle size={16} /> Record Payment
              </button>
            </div>
          )}

          {screen === "main" && balanceDue === 0 && (
            <div className="text-slate-400 text-[0.8125rem]">
              No payment needed
            </div>
          )}

          {screen === "done" && (
            <button
              onClick={resetAll}
              className="py-[0.6875rem] px-5 rounded-[11px] border-none text-white font-bold text-[0.9375rem] cursor-pointer flex items-center gap-2 font-['Plus_Jakarta_Sans',sans-serif] bg-[linear-gradient(135deg,#1D4771,#54B6C3)]"
            >
              <DollarSign size={15} /> New Payment
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
