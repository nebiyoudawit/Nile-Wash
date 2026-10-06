import { useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  Package,
} from "lucide-react";

import { OrderDetailsModal } from "../../../components/OrderDetailsModal";
import { STATUS_CONFIG } from "../../../components/StatusDropdown";
import { StatusPill } from "../../../components/StatusPill";
import {
  NEXT_STEP,
  dueLabel,
  isDueToday,
  isOpenOrder,
  isOverdue,
  isUnpaid,
  matchesSearch,
  paymentLabel,
  toDetailOrder,
} from "../../../utils/orderHelpers";
import "./index.css";
import { t } from "../../../i18n";

const TABS = ["all", "new", "washing", "ready", "delivered", "canceled"];

const ITEMS_PER_PAGE = 5;

const BULK_ACTIONS = [
  { status: "washing", label: t("Start washing") },
  { status: "ready", label: t("Mark ready") },
  { status: "delivered", label: t("Hand over") },
  { status: "canceled", label: t("Cancel") },
];

const PAY_TONE = {
  paid: "text-emerald-600",
  partial: "text-amber-600",
  unpaid: "text-red-600",
};

const DUE_TONE = {
  overdue: "text-red-600 font-semibold",
  today: "text-amber-600 font-semibold",
  normal: "text-slate-600",
  none: "text-slate-300",
};

const th =
  "px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider border-b-2 border-slate-200 whitespace-nowrap";

const td = "px-4 py-3.5 text-sm";

const checkboxClass =
  "w-[18px] h-[18px] border-2 border-slate-300 rounded-md cursor-pointer accent-[#1D4771]";

function NextStepButton({ order, onAdvance }) {
  const next = NEXT_STEP[order.status];

  if (!next) return <span className="text-slate-300">—</span>;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onAdvance(order.id, next.status);
      }}
      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1D4771] bg-white border-2 border-[rgba(84,182,195,0.5)] cursor-pointer whitespace-nowrap transition-colors hover:bg-[rgba(84,182,195,0.12)]"
    >
      {next.label}
    </button>
  );
}

function FilterChip({ label, count, active, alert, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[0.8125rem] font-semibold cursor-pointer border-2 transition-colors ${
        active
          ? "bg-[rgba(84,182,195,0.15)] border-[#54B6C3] text-slate-800"
          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
      }`}
    >
      {alert && <span className="w-1.5 h-1.5 rounded-full bg-red-600" />}
      {label}
      <span className="font-medium text-slate-400">{count}</span>
    </button>
  );
}

export function Orders({
  orders: propOrders,
  onStatusChange: propOnStatusChange,
  onBulkStatusChange: propOnBulkStatusChange,
  onOpenNewOrder,
  onPickupOrder,
  onPaymentRecorded,
}) {
  const [localOrders, setLocalOrders] = useState(propOrders || []);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [filters, setFilters] = useState({
    today: false,
    overdue: false,
    unpaid: false,
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [openOrderId, setOpenOrderId] = useState(null);

  // Prefer parent-provided orders, fall back to local
  const orders = propOrders ?? localOrders;

  const handleStatusChange = (orderId, newStatus) => {
    if (propOnStatusChange) {
      propOnStatusChange(orderId, newStatus);
    } else {
      setLocalOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
      );
    }
  };

  // The row's next-step button. Handing over an order that still has a
  // balance goes through Pickup so the money is collected first; a fully
  // paid order is handed over straight away.
  const handleAdvance = (orderId, nextStatus) => {
    const order = orders.find((o) => o.id === orderId);

    if (nextStatus === "delivered" && order && isUnpaid(order) && onPickupOrder) {
      onPickupOrder(toDetailOrder(order));
      return;
    }

    handleStatusChange(orderId, nextStatus);
  };

  const handleBulkStatusChange = (newStatus) => {
    if (!selectedIds.length) return;

    // Bulk hand over only covers paid orders; unpaid ones stay selected
    // so they can be picked up one by one.
    if (newStatus === "delivered") {
      const owing = selectedIds.filter((id) => {
        const order = orders.find((o) => o.id === id);
        return order && isUnpaid(order);
      });

      if (owing.length > 0) {
        const paidIds = selectedIds.filter((id) => !owing.includes(id));

        if (paidIds.length > 0) {
          if (propOnBulkStatusChange) propOnBulkStatusChange(paidIds, newStatus);
          else paidIds.forEach((id) => handleStatusChange(id, newStatus));
        }

        setSelectedIds(owing);
        return;
      }
    }

    if (propOnBulkStatusChange) {
      propOnBulkStatusChange(selectedIds, newStatus);
    } else if (propOnStatusChange) {
      selectedIds.forEach((id) => propOnStatusChange(id, newStatus));
    } else {
      setLocalOrders((prev) =>
        prev.map((o) =>
          selectedIds.includes(o.id) ? { ...o, status: newStatus } : o,
        ),
      );
    }

    setSelectedIds([]);
  };

  // Any change to what is listed starts again from page 1 with nothing selected
  const resetList = () => {
    setCurrentPage(1);
    setSelectedIds([]);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    resetList();
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    resetList();
  };

  const toggleFilter = (key) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
    resetList();
  };

  // Search + chips apply to every tab; the tabs then split by status
  const filtered = orders.filter(
    (o) =>
      matchesSearch(o, searchQuery) &&
      (!filters.today || isDueToday(o)) &&
      (!filters.overdue || isOverdue(o)) &&
      (!filters.unpaid || isUnpaid(o)),
  );

  const countFor = (tab) =>
    tab === "all"
      ? filtered.length
      : filtered.filter((o) => o.status === tab).length;

  const listed =
    activeTab === "all"
      ? filtered
      : filtered.filter((o) => o.status === activeTab);

  const totalPages = Math.max(1, Math.ceil(listed.length / ITEMS_PER_PAGE));
  const page = Math.min(currentPage, totalPages);
  const pageOrders = listed.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const allOnPageSelected =
    pageOrders.length > 0 && pageOrders.every((o) => selectedIds.includes(o.id));

  const handleSelectAll = (e) => {
    const pageIds = pageOrders.map((o) => o.id);

    setSelectedIds(
      e.target.checked
        ? [...new Set([...selectedIds, ...pageIds])]
        : selectedIds.filter((id) => !pageIds.includes(id)),
    );
  };

  const handleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  // Only offer a bulk step that every selected order can actually take:
  // one step forward, or cancel before it is delivered
  const selectedOrders = orders.filter((o) => selectedIds.includes(o.id));

  const bulkActions = BULK_ACTIONS.filter((action) =>
    selectedOrders.every((o) =>
      action.status === "canceled"
        ? isOpenOrder(o)
        : NEXT_STEP[o.status]?.status === action.status,
    ),
  );

  const openOrder = orders.find((o) => o.id === openOrderId) || null;

  const openCount = orders.filter(isOpenOrder).length;
  const dueTodayCount = orders.filter(isDueToday).length;
  const overdueCount = orders.filter(isOverdue).length;
  const unpaidCount = orders.filter(isUnpaid).length;

  return (
    <div className="orders-page font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] animate-[employee-orders-fadeIn_0.6s_ease-out]">
      {/* Page Header */}

      <div className="flex justify-between items-start mb-6 flex-wrap gap-4">
        <div>
          <h1 className="employee-orders-orders-management font-['Plus_Jakarta_Sans',sans-serif] text-4xl font-extrabold mb-2 tracking-[-0.02em]">
            {t("Orders")}
          </h1>

          <p className="text-slate-500 text-base">
            {openCount} {t("open orders ·")} {dueTodayCount} {t("due today")}
          </p>
        </div>

        <div className="flex gap-3 items-center flex-wrap">
          <button
            onClick={onOpenNewOrder}
            className="action-btn flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-[0.9375rem] cursor-pointer transition-all duration-300 border-none text-white bg-gradient-to-br from-[#1D4771] to-[#54B6C3] shadow-[0_4px_12px_rgba(29,71,113,0.3)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(29,71,113,0.4)] [&_svg]:w-[18px] [&_svg]:h-[18px]"
          >
            <Plus />
            {t("New Order")}
          </button>
        </div>
      </div>

      {/* Search + quick filters */}

      <div className="flex gap-3 mb-5 flex-wrap items-center">
        <div className="flex-[1_1_280px] relative min-w-0">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />

          <input
            type="search"
            aria-label={t("Search orders")}
            placeholder={t("Search order #, name or phone")}
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full py-3 pl-11 pr-4 border-2 border-slate-200 rounded-xl text-[0.9375rem] bg-white transition-all duration-200 placeholder:text-slate-400 focus:outline-none focus:border-[#54B6C3] focus:shadow-[0_0_0_3px_rgba(84,182,195,0.1)]"
          />
        </div>

        <div
          role="group"
          aria-label={t("Quick filters")}
          className="flex gap-2 flex-wrap"
        >
          <FilterChip
            label={t("Due today")}
            count={dueTodayCount}
            active={filters.today}
            onClick={() => toggleFilter("today")}
          />

          <FilterChip
            label={t("Overdue")}
            count={overdueCount}
            active={filters.overdue}
            alert
            onClick={() => toggleFilter("overdue")}
          />

          <FilterChip
            label={t("Unpaid")}
            count={unpaidCount}
            active={filters.unpaid}
            onClick={() => toggleFilter("unpaid")}
          />
        </div>
      </div>

      <div className="bg-white rounded-[20px] border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        {/* Status tabs */}

        <div
          role="tablist"
          aria-label={t("Status")}
          className="flex border-b border-slate-200 overflow-x-auto px-3"
        >
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => handleTabChange(tab)}
              className={`flex items-center gap-2 px-4 py-3.5 text-sm font-semibold whitespace-nowrap cursor-pointer bg-transparent border-0 border-b-2 transition-colors ${
                activeTab === tab
                  ? "text-slate-900 border-[#1D4771]"
                  : "text-slate-500 border-transparent hover:text-slate-700"
              }`}
            >
              {tab === "all" ? t("All") : STATUS_CONFIG[tab].label}

              <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600 border border-slate-200">
                {countFor(tab)}
              </span>
            </button>
          ))}
        </div>

        {/* Table */}

        {listed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 px-8 text-slate-400">
            <Package size={48} className="mb-4 opacity-50" />

            <p className="text-[0.9375rem] font-medium">
              {t("No orders match. Try clearing a filter.")}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse">
              <thead className="bg-gradient-to-br from-slate-50 to-slate-100">
                <tr>
                  <th className={`${th} w-10`}>
                    <input
                      type="checkbox"
                      aria-label={t("Select all on this page")}
                      checked={allOnPageSelected}
                      onChange={handleSelectAll}
                      className={checkboxClass}
                    />
                  </th>

                  <th className={th}>{t("Order")}</th>

                  <th className={th}>{t("Customer")}</th>

                  <th className={th}>{t("Items")}</th>

                  <th className={th}>{t("Total")}</th>

                  <th className={th}>{t("Payment")}</th>

                  <th className={th}>{t("Due")}</th>

                  <th className={th}>{t("Status")}</th>

                  <th className={`${th} text-right`}>{t("Next step")}</th>
                </tr>
              </thead>

              <tbody>
                {pageOrders.map((order) => {
                  const due = dueLabel(order);
                  const pay = paymentLabel(order);
                  const selected = selectedIds.includes(order.id);

                  return (
                    <tr
                      key={order.id}
                      onClick={() => setOpenOrderId(order.id)}
                      className={`border-b border-slate-100 transition-colors duration-200 cursor-pointer last:border-b-0 hover:bg-[linear-gradient(135deg,rgba(29,71,113,0.03),rgba(84,182,195,0.03))] ${
                        selected || order.id === openOrderId
                          ? "bg-[linear-gradient(135deg,rgba(29,71,113,0.08),rgba(84,182,195,0.08))]"
                          : ""
                      }`}
                    >
                      <td
                        className={`${td} ${
                          isOverdue(order)
                            ? "shadow-[inset_3px_0_0_#dc2626]"
                            : ""
                        }`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          aria-label={t("Select {id}", { id: order.id })}
                          checked={selected}
                          onChange={() => handleSelectOne(order.id)}
                          className={checkboxClass}
                        />
                      </td>

                      <td className={td}>
                        <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 text-[0.9rem]">
                          {order.id}
                        </span>

                        <div className="text-slate-400 text-xs">
                          {order.time}
                        </div>
                      </td>

                      <td className={td}>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-semibold text-slate-700">
                            {order.customer}
                          </span>

                          <span className="text-slate-400 text-[0.8125rem]">
                            {order.phone}
                          </span>
                        </div>
                      </td>

                      <td className={`${td} text-slate-500`}>
                        {order.items}
                      </td>

                      <td className={td}>
                        <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 whitespace-nowrap">
                          {order.total} {t("Birr")}
                        </span>
                      </td>

                      <td className={td}>
                        <span
                          className={`font-semibold whitespace-nowrap ${PAY_TONE[pay.tone]}`}
                        >
                          {pay.text}
                        </span>
                      </td>

                      <td className={td}>
                        <span
                          className={`whitespace-nowrap ${DUE_TONE[due.tone]}`}
                        >
                          {due.text}
                        </span>
                      </td>

                      <td className={td}>
                        <StatusPill status={order.status} />
                      </td>

                      <td className={`${td} text-right`}>
                        <NextStepButton
                          order={order}
                          onAdvance={handleAdvance}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}

        <div className="flex justify-between items-center gap-3 flex-wrap px-5 py-4 border-t border-slate-100">
          <span className="text-sm text-slate-500">
            {t("Showing")} {pageOrders.length} {t("of")} {listed.length} {t("orders")}
          </span>

          {totalPages > 1 && (
            <div className="flex items-center gap-3">
              <button
                aria-label={t("Previous page")}
                onClick={() => setCurrentPage(page - 1)}
                disabled={page === 1}
                className="p-2 bg-white border-2 border-slate-200 rounded-[10px] cursor-pointer transition-all duration-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="text-sm text-slate-500 font-medium">
                {t("Page")} {page} {t("of")} {totalPages}
              </span>

              <button
                aria-label={t("Next page")}
                onClick={() => setCurrentPage(page + 1)}
                disabled={page === totalPages}
                className="p-2 bg-white border-2 border-slate-200 rounded-[10px] cursor-pointer transition-all duration-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bulk action bar */}

      {selectedIds.length > 0 && (
        <div className="sticky bottom-4 z-20 mt-4 flex items-center gap-2 flex-wrap px-4 py-3 rounded-xl bg-slate-900 text-white shadow-[0_8px_24px_rgba(15,23,42,0.3)]">
          <span className="text-sm font-bold mr-2">
            {selectedIds.length} {t("selected")}
          </span>

          {bulkActions.map((action) => (
            <button
              key={action.status}
              type="button"
              onClick={() => handleBulkStatusChange(action.status)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-transparent border border-white/30 cursor-pointer transition-colors hover:bg-white/10"
            >
              {action.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="ml-auto px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-transparent border border-white/30 cursor-pointer transition-colors hover:bg-white/10"
          >
            {t("Clear")}
          </button>
        </div>
      )}

      {/* Order Details Modal */}

      <OrderDetailsModal
        isOpen={!!openOrder}
        onClose={() => setOpenOrderId(null)}
        order={openOrder}
        onStatusChange={handleStatusChange}
        onPaymentRecorded={onPaymentRecorded}
        onPickup={(order) => {
          setOpenOrderId(null);
          onPickupOrder?.(order);
        }}
      />
    </div>
  );
}
