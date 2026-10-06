import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Calendar,
  Download,
  Printer,
  CheckSquare,
  Square,
  Package,
  ChevronDown,
  Filter,
  Search,
} from "lucide-react";
import { useAppData } from "../../../data/appDataContext";
import {
  amountOwed,
  amountPaid,
  dayFromToday,
} from "../../../utils/orderHelpers";
import "./index.css";
import { t } from "../../../i18n";

const STATUS_META = {
  new: { label: t("New"), color: "#1e40af", bg: "#dbeafe" },
  washing: { label: t("Washing"), color: "#92400e", bg: "#fef3c7" },
  ready: { label: t("Ready"), color: "#065f46", bg: "#d1fae5" },
  delivered: { label: t("Delivered"), color: "#475569", bg: "#f1f5f9" },
  canceled: { label: t("Canceled"), color: "#991b1b", bg: "#fee2e2" },
};

export function AllOrders() {
  const navigate = useNavigate();

  // Same orders the front desk works with. Orders without a stored date
  // were taken today.
  const { orders } = useAppData();
  const today = dayFromToday(0);

  const ORDERS = orders.map((o) => ({
    ...o,
    paid: amountPaid(o),
    due: amountOwed(o),
    date: o.date || today,
  }));

  const [selectedDate, setSelectedDate] = useState(today);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrders, setSelectedOrders] = useState([]);

  // Filter logic
  const filteredOrders = ORDERS.filter((o) => o.date === selectedDate)
    .filter((o) => statusFilter === "all" || o.status === statusFilter)
    .filter(
      (o) =>
        o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.phone.includes(searchQuery),
    );

  const allSelected =
    filteredOrders.length > 0 &&
    selectedOrders.length === filteredOrders.length;

  const toggleAll = () => {
    if (allSelected) setSelectedOrders([]);
    else setSelectedOrders(filteredOrders.map((o) => o.id));
  };

  const toggleOrder = (id) => {
    if (selectedOrders.includes(id))
      setSelectedOrders(selectedOrders.filter((x) => x !== id));
    else setSelectedOrders([...selectedOrders, id]);
  };

  // Summary
  const summary = {
    totalOrders: filteredOrders.length,
    outstanding: filteredOrders.filter((o) => o.due > 0).length,
    totalRevenue: filteredOrders.reduce((s, o) => s + o.total, 0),
    totalPaid: filteredOrders.reduce((s, o) => s + o.paid, 0),
    totalDue: filteredOrders.reduce((s, o) => s + o.due, 0),
  };

  return (
    <div className="all-orders-page">
      {/* Header */}
      <div className="all-orders-header">
        <h1 className="all-orders-title">{t("All Orders")}</h1>
        <p className="all-orders-view-and-manage">
          {t("View and manage orders by date with bulk actions")}
        </p>
      </div>

      {/* Filters & Actions */}
      <div className="all-orders-filters-actions">
        <div className="all-orders-filters-actions-div">
          {/* Date picker */}
          <div className="all-orders-date-picker">
            <label className="all-orders-date">{t("Date")}</label>
            <div className="all-orders-date-picker-div">
              <Calendar size={16} className="all-orders-date-picker-icon" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="all-orders-date-picker-input"
                onFocus={(e) => (e.target.style.borderColor = "#54B6C3")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
              />
            </div>
          </div>

          {/* Status filter */}
          <div className="all-orders-status-filter">
            <label className="all-orders-date">{t("Status")}</label>
            <div className="all-orders-date-picker-div">
              <Filter size={16} className="all-orders-date-picker-icon" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="all-orders-status-filter-select"
                onFocus={(e) => (e.target.style.borderColor = "#54B6C3")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
              >
                <option value="all">{t("All Status")}</option>
                {Object.entries(STATUS_META).map(([key, s]) => (
                  <option key={key} value={key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Search */}
          <div className="all-orders-search">
            <label className="all-orders-date">{t("Search")}</label>
            <div className="all-orders-date-picker-div">
              <Search size={16} className="all-orders-date-picker-icon" />
              <input
                placeholder={t("Order ID, customer, phone...")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="all-orders-date-picker-input"
                onFocus={(e) => (e.target.style.borderColor = "#54B6C3")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
              />
            </div>
          </div>
        </div>

        {/* Bulk actions */}
        {selectedOrders.length > 0 && (
          <div className="all-orders-filters-actions-div-2">
            <span className="all-orders-selected">
              {selectedOrders.length} {t("selected")}
            </span>
            <div className="all-orders-filters-actions-div-3" />
            <button className="bulk-btn">
              <Printer size={16} /> {t("Print")}
            </button>
            <button className="bulk-btn">
              <Download size={16} /> {t("Export")}
            </button>
          </div>
        )}
      </div>

      {/* Orders table */}
      <div className="all-orders-orders-table">
        <div className="all-orders-orders-table-div">
          <table className="all-orders-orders-table-table">
            <thead>
              <tr className="all-orders-orders-table-tr">
                <th className="all-orders-orders-table-th">
                  <button
                    onClick={toggleAll}
                    className="all-orders-orders-table-button"
                  >
                    {allSelected ? (
                      <CheckSquare size={18} color="#1D4771" />
                    ) : (
                      <Square size={18} color="#cbd5e1" />
                    )}
                  </button>
                </th>
                {[t("Order ID"), t("Customer"), t("Phone"), t("Status"), t("Items"), t("Total"), t("Paid"), t("Due")].map((h) => (
                  <th key={h} className="all-orders-orders-table-th-2">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const s = STATUS_META[order.status];
                const isSelected = selectedOrders.includes(order.id);
                return (
                  <tr
                    key={order.id}
                    className="all-orders-orders-table-tr-2 order-row"
                    style={{
                      background: isSelected ? "#f0f9ff" : "white",
                      cursor: "pointer",
                    }}
                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                  >
                    <td className="all-orders-orders-table-td">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleOrder(order.id);
                        }}
                        className="all-orders-orders-table-button"
                      >
                        {isSelected ? (
                          <CheckSquare size={18} color="#1D4771" />
                        ) : (
                          <Square size={18} color="#cbd5e1" />
                        )}
                      </button>
                    </td>
                    <td className="all-orders-orders-table-td">
                      <span className="all-orders-orders-table-span">
                        {order.id}
                      </span>
                    </td>
                    <td className="all-orders-orders-table-td">
                      <span className="all-orders-orders-table-span-2">
                        {order.customer}
                      </span>
                    </td>
                    <td className="all-orders-orders-table-td">
                      <span className="all-orders-orders-table-span-3">
                        {order.phone}
                      </span>
                    </td>
                    <td className="all-orders-orders-table-td">
                      <span
                        className="all-orders-orders-table-span-4"
                        style={{ background: s.bg, color: s.color }}
                      >
                        {s.label}
                      </span>
                    </td>
                    <td className="all-orders-orders-table-td">
                      <span className="all-orders-orders-table-span-5">
                        {order.items}
                      </span>
                    </td>
                    <td className="all-orders-orders-table-td">
                      <span className="all-orders-birr">
                        {order.total.toLocaleString()} {t("Birr")}
                      </span>
                    </td>
                    <td className="all-orders-orders-table-td">
                      <span className="all-orders-birr-2">
                        {order.paid.toLocaleString()} {t("Birr")}
                      </span>
                    </td>
                    <td className="all-orders-orders-table-td">
                      <span
                        className="all-orders-orders-table-span-6"
                        style={{ color: order.due > 0 ? "#dc2626" : "#10b981" }}
                      >
                        {order.due > 0
                          ? `${order.due.toLocaleString()} ${t("Birr")}`
                          : "✓"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredOrders.length === 0 && (
          <div className="all-orders-orders-table-div-2">
            <Package size={48} className="all-orders-orders-table-icon" />
            <p className="all-orders-no-orders-found">{t("No orders found")}</p>
            <p className="all-orders-try-adjusting-your">
              {t("Try adjusting your filters or search query")}
            </p>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="all-orders-summary">
        <h3 className="all-orders-summary-for">
          {t("Summary for")}{" "}
          {new Date(selectedDate).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </h3>
        <div className="all-orders-summary-div">
          {[
            {
              label: t("Total Orders"),
              value: summary.totalOrders,
              color: "#3b82f6",
            },
            {
              label: t("Outstanding"),
              value: summary.outstanding,
              color: "#f59e0b",
            },
            {
              label: t("Total Revenue"),
              value: `${summary.totalRevenue.toLocaleString()} ${t("Birr")}`,
              color: "#10b981",
            },
            {
              label: t("Total Paid"),
              value: `${summary.totalPaid.toLocaleString()} ${t("Birr")}`,
              color: "#10b981",
            },
            {
              label: t("Total Due"),
              value: `${summary.totalDue.toLocaleString()} ${t("Birr")}`,
              color: "#dc2626",
            },
          ].map((stat, i) => (
            <div key={i} className="all-orders-summary-div-2">
              <p className="all-orders-summary-p">{stat.label}</p>
              <p
                className="all-orders-summary-p-2"
                style={{ color: stat.color }}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
