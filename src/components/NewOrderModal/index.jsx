import { useState, useEffect } from "react";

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
import { useAppData } from "../../data/appDataContext";
import { PrintPreview } from "../PrintPreview";
import {
  receiptFromNewOrder,
  tagsFromLines,
} from "../PrintPreview/receiptData";
import { useAuth } from "../../auth/authContext";
import { createCustomer, createOrder, getCustomers } from "../../data/api";
import "./index.css";
import { t } from "../../i18n";

// ── Static data ────────────────────────────────────────────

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

// ── Payment methods config ─────────────────────────────────

const PAY_METHODS = [
  {
    v: "cash",
    label: t("Cash"),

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
    label: t("Bank Transfer"),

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
    v: "later",
    label: t("Pay Later"),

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

// Local ids for the lines on screen; the server gives the real ones
let nextLineId = 1;

export function NewOrderModal({ isOpen, onClose, onOrderCreated }) {
  // Items, services and the express rate come from Price Management

  const { accounts, pricing, reloadOrders } = useAppData();

  // The shop's own accounts, by name
  const BANKS = accounts.map((a) => a.name);
  const { token } = useAuth();

  // Server message when the customer can't be found or saved
  const [customerError, setCustomerError] = useState("");

  // Items turned off in Price Management are hidden here; orders already
  // taken keep their own copy of the item name and price.

  const ITEMS = pricing.items.filter((i) => i.active !== false);

  const SERVICES = pricing.services;

  const expressMultiplier = Number(pricing.expressMultiplier) || 1;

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

  // The LS-0001 number comes from the server once the order is saved
  const [orderId, setOrderId] = useState("");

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
      setCreated(false);

      setShowPrint(false);
      setPrintOrder(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const itemData = ITEMS.find((i) => String(i.id) === selectedItem);

  const serviceData = SERVICES.find((s) => String(s.id) === selectedService);

  const unitPrice =
    itemData && serviceData
      ? Math.round(itemData.price * serviceData.multiplier)
      : null;

  const subtotal = orderLines.reduce((s, l) => s + l.lineTotal, 0);

  const total = Math.round(subtotal * (serviceType === "express" ? expressMultiplier : 1));

  const paidNow = (() => {
    if (payMethod === "cash")
      return Math.min(total, Number(amountReceived) || 0);

    if (payMethod === "bank") return Math.min(total, Number(bankAmount) || 0);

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

  const canCreate =
    customerName &&
    orderLines.length > 0 &&
    payMethod &&
    (payMethod !== "bank" || selectedBank);

  const handleSearch = async () => {
    const q = phoneSearch.trim();

    if (!q) return;

    setCustomerError("");

    try {
      const [found] = await getCustomers(token, q);

      setSearchResult(found || null);

      setSearchDone(true);
    } catch (err) {
      setCustomerError(t(err.message));
    }
  };

  const handleAddLine = () => {
    if (!itemData || !serviceData || quantity < 1) return;

    const colorData = COLOR_PALETTE.find((c) => c.id === lineColor);

    const colorLabel = colorData ? colorData.label : "";

    const idx = orderLines.findIndex(
      (l) =>
        l.itemId === itemData.id &&
        l.serviceId === serviceData.id &&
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
          id: nextLineId++,

          itemId: itemData.id,

          serviceId: serviceData.id,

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
    orderId: orderId || "NOT SAVED",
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
    expressMultiplier,
  });

  const handleCreate = async () => {
    if (!canCreate) return;

    setCustomerError("");

    try {
      // A customer typed in by hand is saved first. They then count as
      // selected, so trying again after an error doesn't add them twice.
      let customer = selectedCustomer;

      if (!customer) {
        customer = await createCustomer(token, { name: newName, phone: newPhone });

        setSearchResult(customer);
        setSearchDone(true);
        setSelectedCustomer(customer);
      }

      const payment =
        paidNow > 0
          ? payMethod === "cash"
            ? { method: "CASH", amount: paidNow }
            : {
                method: "TRANSFER",
                accountId: accounts.find((a) => a.name === selectedBank)?.id,
                amount: paidNow,
              }
          : undefined;

      // Prices are worked out again on the server from the price list
      const saved = await createOrder(token, {
        customerId: customer.id,
        serviceType: serviceType.toUpperCase(),
        pickupDate: pickupDate || undefined,
        lines: orderLines.map((line) => ({
          itemId: line.itemId,
          serviceId: line.serviceId,
          quantity: line.qty,
          color: line.colorLabel || undefined,
          note: line.note || undefined,
        })),
        payment,
      });

      setOrderId(saved.id);
      setPrintOrder({ ...buildPrintOrder(), orderId: saved.id });
      setCreated(true);

      reloadOrders().catch(() => {});
      onOrderCreated?.(saved);
    } catch (err) {
      setCustomerError(t(err.message));
    }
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
          <div className="w-full max-w-[420px] animate-[new-order-popIn_0.3s_ease-out] rounded-3xl bg-white p-10 text-center shadow-[0_24px_64px_rgba(0,0,0,0.2)]">
            <div className="mx-auto mb-[1.375rem] flex h-[68px] w-[68px] items-center justify-center rounded-full bg-gradient-to-br from-[#1D4771] to-[#54B6C3]">
              <CheckCircle size={34} color="white" />
            </div>

            <h2 className="mb-2 font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-extrabold text-[#0f172a]">
              {t("Order Created!")}
            </h2>

            <p className="mb-1 text-[#64748b]">
              {t("Order")} <strong className="text-[#1D4771]">{orderId}</strong>
            </p>

            <p className="mb-0.5 text-[1.125rem] font-bold text-[#0f172a]">
              {customerName}
            </p>

            <p className="mb-3 text-sm text-[#94a3b8]">
              {total.toLocaleString()} {t("Birr ·")} {orderLines.length} {t("items")}
            </p>

            {balanceDue > 0 && (
              <div className="mb-3 inline-flex items-center rounded-full bg-[#fef2f2] px-3.5 py-1.5">
                <span className="text-[0.8125rem] font-bold text-red-600">
                  {t("Balance due:")} {balanceDue.toLocaleString()} {t("Birr")}
                </span>
              </div>
            )}

            <div className="my-[1.125rem] h-px bg-[#f1f5f9]" />

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 cursor-pointer rounded-xl border-2 border-[#e2e8f0] bg-white px-3 py-3 font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-[#64748b]"
              >
                {t("Close")}
              </button>

              <button
                onClick={() => setShowPrint(true)}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-3 py-3 font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-white"
              >
                <Printer size={16} /> {t("Print")}
              </button>
            </div>
          </div>
        </div>

        {showPrint && printOrder && (
          <PrintPreview
            receipt={receiptFromNewOrder(printOrder)}
            tags={tagsFromLines(
              printOrder.orderId,
              printOrder.customerName,
              printOrder.lines,
            )}
            onClose={() => setShowPrint(false)}
          />
        )}
      </>
    );

  // ── Main modal ─────────────────────────────────────────────

  return (
    <>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-md">
        <div className="flex max-h-[92vh] w-full max-w-[880px] animate-[new-order-modalIn_0.28s_ease-out] flex-col overflow-hidden rounded-3xl bg-[#f8fafc] shadow-[0_24px_64px_rgba(0,0,0,0.2)]">
          {/* Header */}

          <div className="flex shrink-0 items-center justify-between bg-gradient-to-br from-[#1D4771] to-[#0f3355] px-8 py-[1.375rem]">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(84,182,195,0.2)]">
                <Package size={20} color="#54B6C3" />
              </div>

              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-extrabold text-white">
                  {t("New Order")}
                </h2>

                <p className="mt-0.5 text-[0.8125rem] text-white/45">
                  {t("The order number is given when it is saved")}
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
                text={t("Customer")}
              />

              <div className="mb-3.5 flex gap-3">
                <div className="flex-1">
                  <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    {t("Search by phone")}
                  </label>

                  <div className="relative">
                    <Phone
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]"
                    />

                    <input
                      className={`${FI_CLASS} pl-10`}
                      placeholder={t("+251 9XX XXX XXX")}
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
                    <Search size={15} /> {t("Search")}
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
                          {selectedCustomer ? t(" · Selected ✓") : ""}
                        </p>
                      </div>

                      {!selectedCustomer ? (
                        <button
                          onClick={() => setSelectedCustomer(searchResult)}
                          className="cursor-pointer rounded-lg border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-4 py-2 font-['Inter',sans-serif] text-[0.8125rem] font-semibold text-white"
                        >
                          {t("Select")}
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
                          {t("Change")}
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
                        {t("No customer found — fill in details below.")}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {!selectedCustomer && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                      {t("Full Name")} <span className="text-red-500">*</span>
                    </label>
                    <input
                      className={FI_CLASS}
                      placeholder={t("Customer name")}
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                      {t("Phone")} <span className="text-red-500">*</span>
                    </label>
                    <input
                      className={FI_CLASS}
                      placeholder={t("+251 9XX XXX XXX")}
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
                text={t("Add Items")}
              />

              <div className="grid grid-cols-[1fr_1fr_80px_auto] items-end gap-3">
                <div>
                  <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    {t("Item")}
                  </label>

                  <select
                    className={`${FI_CLASS} nsel`}
                    value={selectedItem}
                    onChange={(e) => setSelectedItem(e.target.value)}
                  >
                    <option value="">{t("Select item…")}</option>
                    {ITEMS.map((i) => (
                      <option key={i.id} value={i.id}>
                        {t(i.label)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    {t("Service")}
                  </label>

                  <select
                    className={`${FI_CLASS} nsel`}
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                  >
                    <option value="">{t("Select service…")}</option>
                    {SERVICES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {t(s.label)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    {t("Qty")}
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
                  <Plus size={15} /> {t("Add")}
                </button>
              </div>

              {unitPrice !== null && (
                <div className="mt-3 rounded-lg border border-[rgba(84,182,195,0.2)] bg-[rgba(84,182,195,0.08)] p-2 px-3.5">
                  <p className="text-sm text-[#0f172a]">
                    {t("Unit price:")}{" "}
                    <strong className="font-['Plus_Jakarta_Sans',sans-serif] text-[#1D4771]">
                      {unitPrice} {t("Birr")}
                    </strong>
                    {quantity > 1 && (
                      <span className="text-[#64748b]">
                        {" "}
                        × {quantity} ={" "}
                        <strong className="text-[#1D4771]">
                          {unitPrice * quantity} {t("Birr")}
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
                    <span>{t("Color")}</span>

                    <span className="text-xs font-normal text-[#94a3b8]">
                      {t("(optional)")}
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
                          title={t(c.label)}
                        >
                          <span
                            className="block h-4 w-4 rounded-full border border-black/10"
                            style={{
                              background: c.swatch,
                              borderColor: c.border || "rgba(0,0,0,0.1)",
                            }}
                          />

                          {t(c.label)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-[0.8125rem] font-semibold text-[#475569]">
                    <AlertCircle size={13} className="text-amber-500" />

                    <span>{t("Special Details")}</span>

                    <span className="text-xs font-normal text-[#94a3b8]">
                      {t("(e.g. hole, stain, torn, fading)")}
                    </span>
                  </label>

                  <textarea
                    className={`${FI_CLASS} min-h-[68px] resize-y`}
                    placeholder={t("Note anything wrong with the garment before washing…")}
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
                  text={t("Current Order")}
                />

                <div className="mb-[1.125rem] overflow-hidden rounded-xl border border-[#f1f5f9]">
                  <div className="grid grid-cols-[1.2fr_1fr_50px_70px_80px_32px] gap-2 border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-[0.625rem]">
                    {[t("Item"), t("Service"), t("Qty"), t("Unit"), t("Total"), ""].map(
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
                            {t(line.itemLabel)}

                            {lc && (
                              <span className="ml-1.5 inline-flex items-center gap-1 align-middle text-[0.6875rem] font-bold uppercase tracking-[0.05em] text-[#64748b]">
                                <span
                                  className="block h-2.5 w-2.5 rounded-full border border-black/10"
                                  style={{
                                    background: lc.swatch,
                                    borderColor: lc.border || "rgba(0,0,0,0.1)",
                                  }}
                                />

                                {t(lc.label)}
                              </span>
                            )}
                          </span>

                          <span className="text-sm text-[#64748b]">
                            {t(line.serviceLabel)}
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
                    {t("Service Type")}
                  </label>

                  <div className="flex gap-2.5">
                    {[
                      {
                        v: "regular",
                        label: t("Regular"),
                        sub: t("Standard turnaround"),
                      },
                      {
                        v: "express",
                        label: t("Express"),
                        sub: `${expressMultiplier}× price · priority`,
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
                    <span className="text-[#64748b]">{t("Subtotal")}</span>
                    <span className="font-semibold text-[#334155]">
                      {subtotal.toLocaleString()} {t("Birr")}
                    </span>
                  </div>

                  {serviceType === "express" && (
                    <div className="mb-2 flex justify-between">
                      <span className="text-amber-500">
                        {t("Express surcharge (×")}{expressMultiplier})
                      </span>
                      <span className="font-semibold text-amber-500">
                        +{(total - subtotal).toLocaleString()} {t("Birr")}
                      </span>
                    </div>
                  )}

                  <div className="my-3 h-px bg-[#e2e8f0]" />

                  <div className="flex items-center justify-between">
                    <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.0625rem] font-bold text-[#0f172a]">
                      {t("Total")}
                    </span>

                    <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.375rem] font-extrabold text-[#1D4771]">
                      {total.toLocaleString()} {t("Birr")}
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
                  text={t("Pickup Date")}
                />

                <div className="max-w-[260px]">
                  <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                    {t("Expected Pickup")}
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
                  text={t("Payment")}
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
                        {t("Amount Received")}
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
                        {t("Change to Give")}
                      </label>

                      <div
                        className={`flex items-center rounded-[10px] border-[1.5px] py-[0.6875rem] px-3.5 font-['Plus_Jakarta_Sans',sans-serif] text-[1.0625rem] font-bold ${change > 0 ? "border-[#86efac] bg-[#f0fdf4] text-emerald-600" : "border-[#e2e8f0] bg-[#f8fafc] text-[#94a3b8]"}`}
                      >
                        {amountReceived
                          ? `${change.toLocaleString()} ${t("Birr")}`
                          : "—"}
                      </div>
                    </div>
                  </div>
                )}

                {payMethod === "bank" && (
                  <div className="grid grid-cols-2 gap-3.5 rounded-xl bg-[#f8fafc] p-[1.125rem]">
                    <div>
                      <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                        {t("Bank / Service")}
                      </label>

                      <select
                        className={`${FI_CLASS} nsel`}
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                      >
                        <option value="">{t("Choose bank…")}</option>
                        {BANKS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[0.8125rem] font-semibold text-[#475569]">
                        {t("Amount Paid")}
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
                {payMethod === "later" && (
                  <div className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-[#fde68a] bg-[#fffbeb] p-4">
                    <Timer size={18} className="shrink-0 text-amber-600" />

                    <div>
                      <p className="text-[0.9375rem] font-semibold text-[#92400e]">
                        {t("Full amount due on pickup")}
                      </p>

                      <p className="text-sm text-[#b45309]">
                        <strong>{total.toLocaleString()} {t("Birr")}</strong> {t("will be added to the customer's balance.")}
                      </p>
                    </div>
                  </div>
                )}

                {payMethod && total > 0 && (
                  <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    <div className="rounded-[10px] border border-[rgba(16,185,129,0.2)] bg-[rgba(16,185,129,0.07)] px-4 py-3">
                      <p className="mb-0.5 text-xs font-bold uppercase tracking-[0.05em] text-emerald-600">
                        {t("Paid Now")}
                      </p>

                      <p className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-extrabold text-emerald-500">
                        {paidNow.toLocaleString()} {t("Birr")}
                      </p>
                    </div>

                    <div
                      className={`rounded-[10px] border px-4 py-3 ${balanceDue > 0 ? "border-[rgba(239,68,68,0.2)] bg-[rgba(239,68,68,0.07)]" : "border-[rgba(16,185,129,0.2)] bg-[rgba(16,185,129,0.07)]"}`}
                    >
                      <p
                        className={`mb-0.5 text-xs font-bold uppercase tracking-[0.05em] ${balanceDue > 0 ? "text-red-600" : "text-emerald-600"}`}
                      >
                        {t("Balance Due")}
                      </p>

                      <p
                        className={`font-['Plus_Jakarta_Sans',sans-serif] text-xl font-extrabold ${balanceDue > 0 ? "text-red-500" : "text-emerald-500"}`}
                      >
                        {balanceDue.toLocaleString()} {t("Birr")}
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
              {customerError ? (
                <strong className="text-red-600">{customerError}</strong>
              ) : orderLines.length > 0 ? (
                <>
                  <strong className="text-[#0f172a]">
                    {orderLines.length}
                  </strong>{" "}
                  {t("items ·")}{" "}
                  <strong className="text-[#1D4771]">
                    {total.toLocaleString()} {t("Birr")}
                  </strong>
                </>
              ) : (
                t("No items added yet")
              )}
            </p>

            <div className="flex gap-2.5">
              <button
                onClick={onClose}
                className="cursor-pointer rounded-[11px] border-2 border-[#e2e8f0] bg-white px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold text-[#64748b]"
              >
                {t("Cancel")}
              </button>

              <button
                onClick={handlePrintDirect}
                disabled={!canCreate}
                className={`flex items-center gap-1.5 rounded-[11px] px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold ${canCreate ? "cursor-pointer border-2 border-[#e2e8f0] bg-white text-[#475569]" : "cursor-not-allowed border-2 border-[#e2e8f0] bg-[#f8fafc] text-[#cbd5e1]"}`}
              >
                <Printer size={15} /> {t("Print")}
              </button>

              <button
                onClick={handleCreate}
                disabled={!canCreate}
                className={`flex items-center gap-2 rounded-[11px] px-6 py-[0.6875rem] font-['Plus_Jakarta_Sans',sans-serif] text-[0.9375rem] font-bold transition-all duration-200 ${canCreate ? "cursor-pointer border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] text-white" : "cursor-not-allowed border-none bg-[#e2e8f0] text-[#94a3b8]"}`}
              >
                <CheckCircle size={15} /> {t("Create Order")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPrint && printOrder && (
        <PrintPreview
          receipt={receiptFromNewOrder(printOrder)}
          tags={tagsFromLines(
            printOrder.orderId,
            printOrder.customerName,
            printOrder.lines,
          )}
          onClose={() => setShowPrint(false)}
        />
      )}
    </>
  );
}
