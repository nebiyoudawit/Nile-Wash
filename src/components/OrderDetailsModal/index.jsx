import { useState } from "react";
import { StatusDropdown, STATUS_CONFIG } from "../StatusDropdown";
import { StatusPill } from "../StatusPill";
import { TakePaymentModal } from "../TakePaymentModal";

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
  MapPin,
} from "lucide-react";
import { toDetailOrder } from "../../utils/orderHelpers";
import { PrintPreview } from "../PrintPreview";
import {
  receiptFromDetailOrder,
  tagsFromLines,
} from "../PrintPreview/receiptData";
import "./index.css";
import { t } from "../../i18n";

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

// ── Main Modal ─────────────────────────────────────────────
// Remounts for each opened order so the modal always starts from that order
export function OrderDetailsModal(props) {
  if (!props.isOpen) return null;

  return <OrderDetailsContent key={props.order?.id ?? "mock"} {...props} />;
}

function OrderDetailsContent({
  order: sourceOrder,
  onClose,
  onPickup,
  onStatusChange,
  onPaymentRecorded,
}) {
  const [order, setOrder] = useState(() => toDetailOrder(sourceOrder) ?? MOCK_ORDER);
  const [editingStatus, setEditingStatus] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [showTakePayment, setShowTakePayment] = useState(false);

  const handleStatusChange = (newStatus) => {
    setOrder((prev) => ({ ...prev, status: newStatus }));
    onStatusChange?.(order.id, newStatus);
    setEditingStatus(false);
  };

  const handlePaymentRecorded = async ({ amount, method, bank }) => {
    const ok = await onPaymentRecorded?.(order.id, amount, { method, bank });

    if (ok === false) return false;

    setOrder((prev) => ({
      ...prev,
      paidNow: prev.paidNow + amount,
      balanceDue: Math.max(0, prev.balanceDue - amount),
      paymentHistory: [
        ...prev.paymentHistory,
        {
          id: Date.now(),
          date: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          }),
          time: new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          method: method === "cash" ? "Cash" : `Bank (${bank})`,
          amount,
          note: "Payment via Order Details",
        },
      ],
    }));
    setShowTakePayment(false);
  };

  return (
    <>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-md">

        <div className="flex max-h-[92vh] w-full max-w-[820px] animate-[order-details-modIn_0.28s_ease-out] flex-col overflow-hidden rounded-3xl bg-[#f8fafc] shadow-[0_24px_64px_rgba(0,0,0,0.2)]">
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between bg-gradient-to-br from-[#1D4771] to-[#0f3355] px-8 py-[1.375rem]">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[rgba(84,182,195,0.2)]">
                <Package size={20} color="#54B6C3" />
              </div>
              <div>
                <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.1875rem] font-extrabold text-white">
                  {t("Order Details")}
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
                  {t("Basic Information")}
                </span>
              </div>

              <div className="mb-4 grid grid-cols-3 gap-3.5">
                <div>
                  <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                    {t("Order ID")}
                  </p>
                  <p className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-[#1D4771]">
                    {order.id}
                  </p>
                </div>
                <div>
                  <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                    {t("Customer")}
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
                    {t("Service Type")}
                  </p>
                  <p className="text-[0.9375rem] font-semibold text-[#0f172a]">
                    {order.serviceType === "express" ? t("⚡ Express") : t("Regular")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3.5">
                <div>
                  <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                    {t("Created")}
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
                    {t("Pickup Date")}
                  </p>
                  <p className="text-[0.9375rem] font-semibold text-[#0f172a]">
                    {order.pickupDate}
                  </p>
                </div>
                <div>
                  <p className="mb-[0.3rem] text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                    {t("Current Status")}
                  </p>

                  {!editingStatus ? (
                    <div className="flex items-center gap-2">
                      <StatusPill status={order.status} size="md" />
                      <button
                        onClick={() => setEditingStatus(true)}
                        className="flex h-[26px] w-[26px] cursor-pointer items-center justify-center rounded-md border border-[#e2e8f0] bg-white text-[#64748b]"
                      >
                        <Edit2 size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <StatusDropdown
                        value={order.status}
                        onChange={handleStatusChange}
                        size="sm"
                      />
                      <button
                        onClick={() => setEditingStatus(false)}
                        className="flex h-[26px] w-[26px] cursor-pointer items-center justify-center rounded-md border border-[#e2e8f0] bg-white text-[#64748b]"
                        title={t("Cancel")}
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
                  {t("Order Items")}
                </span>
              </div>

              <div className="mb-4 overflow-hidden rounded-xl border border-[#f1f5f9]">
                <div className="grid grid-cols-[1.5fr_1fr_80px_100px_100px] gap-2 border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-[0.625rem]">
                  {[t("Item"), t("Service"), t("Qty"), t("Unit Price"), t("Total")].map((h) => (
                    <span
                      key={h}
                      className="text-[0.6875rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]"
                    >
                      {h}
                    </span>
                  ))}
                </div>

                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-[1.5fr_1fr_80px_100px_100px] items-center gap-2 border-b border-[#f1f5f9] px-4 py-3.5"
                  >
                    <span className="text-[0.9375rem] font-semibold text-[#0f172a]">
                      {t(item.itemLabel)}
                    </span>
                    <span className="text-sm text-[#64748b]">{t(item.serviceLabel)}</span>
                    <span className="text-[0.9375rem] text-[#475569]">{item.qty}</span>
                    <span className="text-sm text-[#64748b]">
                      {item.unitPrice != null ? `${item.unitPrice} ${t("Birr")}` : "—"}
                    </span>
                    <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[0.9375rem] font-bold text-emerald-500">
                      {item.lineTotal} {t("Birr")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#f8fafc] p-4">
                <div className="mb-2 flex justify-between">
                  <span className="text-[0.9375rem] text-[#64748b]">{t("Subtotal")}</span>
                  <span className="font-semibold text-[#334155]">{order.subtotal} {t("Birr")}</span>
                </div>
                {order.serviceType === "express" && (
                  <div className="mb-2 flex justify-between">
                    <span className="text-[0.9375rem] text-amber-500">
                      {t("Express surcharge (×1.5)")}
                    </span>
                    <span className="font-semibold text-amber-500">
                      +{order.total - order.subtotal} {t("Birr")}
                    </span>
                  </div>
                )}
                <div className="my-3 h-px bg-[#e2e8f0]" />
                <div className="flex items-center justify-between">
                  <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.0625rem] font-bold text-[#0f172a]">
                    {t("Total")}
                  </span>
                  <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.375rem] font-extrabold text-[#1D4771]">
                    {order.total} {t("Birr")}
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
                  {t("Payment Information")}
                </span>
              </div>

              <div className="mb-[1.125rem] grid grid-cols-3 gap-3">
                {[
                  { label: t("Total Amount"), value: `${order.total} ${t("Birr")}`, color: "#0f172a" },
                  { label: t("Paid to Date"), value: `${order.paidNow} ${t("Birr")}`, color: "#10b981" },
                  {
                    label: t("Balance Due"),
                    value: order.balanceDue > 0 ? `${order.balanceDue} ${t("Birr")}` : t("Paid ✓"),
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

              <div className="mb-2">
                <p className="mb-2.5 text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#94a3b8]">
                  {t("Payment History")}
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
                            {t(payment.method)} · {t(payment.note)}
                          </p>
                        </div>
                        <span className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-bold text-emerald-500">
                          +{payment.amount} {t("Birr")}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm italic text-[#94a3b8]">{t("No payments recorded yet.")}</p>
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
              {t("Cancel")}
            </button>

            <div className="flex gap-2.5">
              <button
                onClick={() => setShowTakePayment(true)}
                disabled={order.balanceDue <= 0}
                className={`flex items-center gap-2 rounded-[11px] px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold ${
                  order.balanceDue > 0
                    ? "cursor-pointer border-2 border-[#e2e8f0] bg-white text-[#475569] hover:border-[#1D4771] hover:text-[#1D4771]"
                    : "cursor-not-allowed border-none bg-[#f1f5f9] text-[#cbd5e1]"
                }`}
              >
                <DollarSign size={15} /> {t("Take Payment")}
              </button>

              <button
                onClick={() => onPickup?.(order)}
                disabled={order.status !== "ready"}
                title={
                  order.status === "ready"
                    ? undefined
                    : t("Only orders marked Ready can be picked up")
                }
                className={`flex items-center gap-2 rounded-[11px] px-[1.125rem] py-[0.6875rem] font-['Inter',sans-serif] text-[0.9375rem] font-semibold ${
                  order.status === "ready"
                    ? "cursor-pointer border-2 border-[#e2e8f0] bg-white text-[#475569]"
                    : "cursor-not-allowed border-none bg-[#f1f5f9] text-[#cbd5e1]"
                }`}
              >
                <Package size={15} /> {t("Pickup")}
              </button>

              <button
                onClick={() => setShowPrint(true)}
                className="flex cursor-pointer items-center gap-2 rounded-[11px] border-none bg-gradient-to-br from-[#1D4771] to-[#54B6C3] px-5 py-[0.6875rem] font-['Plus_Jakarta_Sans',sans-serif] text-[0.9375rem] font-bold text-white"
              >
                <Printer size={15} /> {t("Print Receipt")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPrint && (
        <PrintPreview
          receipt={receiptFromDetailOrder(order)}
          tags={tagsFromLines(order.id, order.customerName, order.items)}
          onClose={() => setShowPrint(false)}
        />
      )}

      {showTakePayment && (
        <TakePaymentModal
          isOpen={showTakePayment}
          onClose={() => setShowTakePayment(false)}
          preselectedOrder={order}
          onPaymentRecorded={handlePaymentRecorded}
        />
      )}
    </>
  );
}