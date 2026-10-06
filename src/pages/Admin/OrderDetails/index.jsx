import { useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  Ban,
  CalendarClock,
  CreditCard,
  Package,
  Phone,
  User,
} from "lucide-react";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { StatusDropdown, STATUS_CONFIG } from "../../../components/StatusDropdown";
import { StatusPill } from "../../../components/StatusPill";
import { useAppData } from "../../../data/appDataContext";
import { dueLabel, isOpenOrder, toDetailOrder } from "../../../utils/orderHelpers";
import { t } from "../../../i18n";

const TIMELINE = ["new", "washing", "ready", "delivered"];

const DUE_TONE = {
  overdue: "text-red-600",
  today: "text-amber-600",
  normal: "text-slate-900",
  none: "text-slate-400",
};

const card = "bg-white rounded-2xl border border-slate-200 p-6";

const cardTitle =
  "flex items-center gap-2 mb-4 font-['Plus_Jakarta_Sans',sans-serif] text-[0.8125rem] font-bold uppercase tracking-[0.07em] text-slate-900";

function Stat({ label, value, tone = "text-slate-900", sub }) {
  return (
    <div className={card}>
      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p
        className={`font-['Plus_Jakarta_Sans',sans-serif] text-2xl font-extrabold ${tone}`}
      >
        {value}
      </p>
      {sub && <p className="mt-0.5 text-[0.8125rem] text-slate-500">{sub}</p>}
    </div>
  );
}

// Admin's own view of one order: money first, full history, and the
// controls only an admin should have (change status, cancel).
export function AdminOrderDetails() {
  const { id } = useParams();
  const { orders, setOrderStatus } = useAppData();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const source = orders.find((o) => o.id === id);

  if (!source) {
    return (
      <div className="font-['Inter',sans-serif]">
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4771] no-underline hover:underline"
        >
          <ArrowLeft size={16} /> {t("All Orders")}
        </Link>

        <div className={`${card} mt-6 py-14 text-center text-slate-400`}>
          <Package size={48} className="mx-auto mb-4 opacity-50" />
          <p className="font-medium">{t("Order")} {id} {t("was not found.")}</p>
        </div>
      </div>
    );
  }

  const order = toDetailOrder(source);
  const due = dueLabel(source);
  const stepIndex = TIMELINE.indexOf(order.status);
  const isCanceled = order.status === "canceled";
  const paidPercent =
    order.total > 0 ? Math.round((order.paidNow / order.total) * 100) : 0;

  return (
    <div className="font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif]">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4771] no-underline hover:underline"
      >
        <ArrowLeft size={16} /> {t("All Orders")}
      </Link>

      {/* Header */}

      <div className="mt-4 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-3xl font-extrabold text-slate-900">
              {t("Order")} {order.id}
            </h1>

            <StatusPill status={order.status} size="lg" />
          </div>

          <p className="mt-1 text-[0.9375rem] text-slate-500">
            {t("Created")} {order.createdDate} {order.createdTime} ·{" "}
            {order.serviceType === "express" ? t("Express") : t("Regular")} {t("service")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
            <span className="text-sm font-semibold text-slate-500">
              {t("Change status")}
            </span>

            <StatusDropdown
              value={order.status}
              onChange={(status) => setOrderStatus(order.id, status)}
            />
          </div>

          {isOpenOrder(source) && (
            <button
              type="button"
              onClick={() => setShowCancelConfirm(true)}
              className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
            >
              <Ban size={16} /> {t("Cancel order")}
            </button>
          )}
        </div>
      </div>

      {/* Money summary */}

      <div className="mb-6 grid grid-cols-4 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <Stat label={t("Order total")} value={`${order.total.toLocaleString()} ${t("Birr")}`} />

        <Stat
          label={t("Paid")}
          value={`${order.paidNow.toLocaleString()} ${t("Birr")}`}
          tone="text-emerald-600"
          sub={t("{n}% of total", { n: paidPercent })}
        />

        <Stat
          label={t("Balance due")}
          value={
            order.balanceDue > 0
              ? `${order.balanceDue.toLocaleString()} ${t("Birr")}`
              : t("Paid in full")
          }
          tone={order.balanceDue > 0 ? "text-red-600" : "text-emerald-600"}
        />

        <Stat
          label={t("Pickup date")}
          value={order.pickupDate}
          tone={DUE_TONE[due.tone]}
          sub={due.tone === "none" ? undefined : due.text}
        />
      </div>

      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-6 max-lg:grid-cols-1">
        <div className="flex flex-col gap-6">
          {/* Items */}

          <div className={card}>
            <h2 className={cardTitle}>
              <Package size={15} className="text-[#1D4771]" /> {t("Items")}
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 pr-3">{t("Item")}</th>
                    <th className="py-2.5 pr-3">{t("Service")}</th>
                    <th className="py-2.5 pr-3">{t("Qty")}</th>
                    <th className="py-2.5 pr-3">{t("Unit price")}</th>
                    <th className="py-2.5 text-right">{t("Total")}</th>
                  </tr>
                </thead>

                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id} className="border-b border-slate-100">
                      <td className="py-3 pr-3 font-semibold text-slate-900">
                        {t(item.itemLabel)}
                      </td>
                      <td className="py-3 pr-3 text-slate-500">
                        {t(item.serviceLabel)}
                      </td>
                      <td className="py-3 pr-3 text-slate-600">{item.qty}</td>
                      <td className="py-3 pr-3 text-slate-500">
                        {item.unitPrice != null ? `${item.unitPrice} ${t("Birr")}` : "—"}
                      </td>
                      <td className="py-3 text-right font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900">
                        {item.lineTotal.toLocaleString()} {t("Birr")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-col gap-1.5 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>{t("Subtotal")}</span>
                <span>{order.subtotal.toLocaleString()} {t("Birr")}</span>
              </div>

              {order.serviceType === "express" && (
                <div className="flex justify-between text-amber-600">
                  <span>{t("Express surcharge")}</span>
                  <span>
                    +{(order.total - order.subtotal).toLocaleString()} {t("Birr")}
                  </span>
                </div>
              )}

              <div className="mt-1 flex justify-between border-t border-slate-200 pt-2.5 font-['Plus_Jakarta_Sans',sans-serif] text-base font-extrabold text-slate-900">
                <span>{t("Total")}</span>
                <span>{order.total.toLocaleString()} {t("Birr")}</span>
              </div>
            </div>
          </div>

          {/* Payments */}

          <div className={card}>
            <h2 className={cardTitle}>
              <CreditCard size={15} className="text-[#1D4771]" /> {t("Payments")}
            </h2>

            {order.paymentHistory.length === 0 ? (
              <p className="text-sm italic text-slate-400">
                {t("No payments recorded yet.")}
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {order.paymentHistory.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {payment.date} {payment.time}
                      </p>
                      <p className="text-[0.8125rem] text-slate-500">
                        {t(payment.method)} · {t(payment.note)}
                      </p>
                    </div>

                    <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-emerald-600">
                      +{payment.amount.toLocaleString()} {t("Birr")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {/* Customer */}

          <div className={card}>
            <h2 className={cardTitle}>
              <User size={15} className="text-[#1D4771]" /> {t("Customer")}
            </h2>

            <p className="font-semibold text-slate-900">
              {order.customerName || "—"}
            </p>

            {order.customerPhone && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <Phone size={13} /> {order.customerPhone}
              </p>
            )}
          </div>

          {/* Progress */}

          <div className={card}>
            <h2 className={cardTitle}>
              <CalendarClock size={15} className="text-[#1D4771]" /> {t("Progress")}
            </h2>

            {isCanceled ? (
              <p className="text-sm font-semibold text-red-600">
                {t("This order was canceled.")}
              </p>
            ) : (
              <ol className="flex flex-col gap-3 text-sm">
                {TIMELINE.map((step, i) => {
                  const done = i <= stepIndex;

                  return (
                    <li key={step} className="flex items-center gap-3">
                      <span
                        className={`h-2.5 w-2.5 rounded-full border-2 ${
                          done
                            ? "border-[#54B6C3] bg-[#54B6C3]"
                            : "border-slate-300 bg-white"
                        }`}
                      />

                      <span
                        className={done ? "text-slate-900" : "text-slate-400"}
                      >
                        {STATUS_CONFIG[step].label}
                      </span>

                      {i === stepIndex && (
                        <span className="ml-auto text-xs text-slate-400">
                          {t("Now")}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={showCancelConfirm}
        title={t("Cancel order {id}?", { id: order.id })}
        message={t("The order stays in the records as Canceled. Any money already paid is not refunded automatically.")}
        confirmLabel={t("Cancel order")}
        cancelLabel={t("Keep order")}
        icon={<Ban size={26} />}
        danger
        onConfirm={() => {
          setOrderStatus(order.id, "canceled");
          setShowCancelConfirm(false);
        }}
        onCancel={() => setShowCancelConfirm(false)}
      />
    </div>
  );
}
