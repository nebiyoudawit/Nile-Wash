import { useState } from "react";
import {
  Calendar,
  Download,
  Printer,
  CheckSquare,
  Square,
  Trash2,
  Package,
  ChevronDown,
  Filter,
  Search,
} from "lucide-react";
import "./index.css";

// ── Mock data ──────────────────────────────────────────────
const ORDERS = [
  {
    id: "LS-007",
    customer: "Abebe Kebede",
    phone: "+251 911 234 567",
    status: "washing",
    items: 5,
    total: 241,
    paid: 61,
    due: 180,
    date: "2026-02-18",
  },
  {
    id: "LS-003",
    customer: "Tigist Alemayehu",
    phone: "+251 922 345 678",
    status: "ready",
    items: 2,
    total: 240,
    paid: 0,
    due: 240,
    date: "2026-02-18",
  },
  {
    id: "LS-012",
    customer: "Dawit Haile",
    phone: "+251 933 456 789",
    status: "new",
    items: 3,
    total: 180,
    paid: 180,
    due: 0,
    date: "2026-02-18",
  },
  {
    id: "LS-009",
    customer: "Yonas Tesfaye",
    phone: "+251 955 678 901",
    status: "ready",
    items: 4,
    total: 918,
    paid: 458,
    due: 460,
    date: "2026-02-17",
  },
  {
    id: "LS-011",
    customer: "Biruk Tadesse",
    phone: "+251 977 890 123",
    status: "delivered",
    items: 1,
    total: 135,
    paid: 135,
    due: 0,
    date: "2026-02-17",
  },
  {
    id: "LS-014",
    customer: "Kedir Hussain",
    phone: "+251 999 012 345",
    status: "washing",
    items: 2,
    total: 200,
    paid: 50,
    due: 150,
    date: "2026-02-16",
  },
  {
    id: "LS-008",
    customer: "Sara Bekele",
    phone: "+251 944 567 890",
    status: "delivered",
    items: 6,
    total: 450,
    paid: 450,
    due: 0,
    date: "2026-02-16",
  },
  {
    id: "LS-015",
    customer: "Meron Tadesse",
    phone: "+251 988 123 456",
    status: "new",
    items: 2,
    total: 120,
    paid: 60,
    due: 60,
    date: "2026-02-15",
  },
];

const STATUS_META = {
  new: { label: "New", color: "#1e40af", bg: "#dbeafe" },
  washing: { label: "Washing", color: "#92400e", bg: "#fef3c7" },
  ready: { label: "Ready", color: "#065f46", bg: "#d1fae5" },
  delivered: { label: "Delivered", color: "#475569", bg: "#f1f5f9" },
  canceled: { label: "Canceled", color: "#991b1b", bg: "#fee2e2" },
};

export function AllOrders() {
  const [selectedDate, setSelectedDate] = useState("2026-02-18");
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
        <h1 className="all-orders-title">All Orders</h1>
        <p className="all-orders-view-and-manage">
          View and manage orders by date with bulk actions
        </p>
      </div>

      {/* Filters & Actions */}
      <div className="all-orders-filters-actions">
        <div className="all-orders-filters-actions-div">
          {/* Date picker */}
          <div className="all-orders-date-picker">
            <label className="all-orders-date">Date</label>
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
            <label className="all-orders-date">Status</label>
            <div className="all-orders-date-picker-div">
              <Filter size={16} className="all-orders-date-picker-icon" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="all-orders-status-filter-select"
                onFocus={(e) => (e.target.style.borderColor = "#54B6C3")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
              >
                <option value="all">All Status</option>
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
            <label className="all-orders-date">Search</label>
            <div className="all-orders-date-picker-div">
              <Search size={16} className="all-orders-date-picker-icon" />
              <input
                placeholder="Order ID, customer, phone..."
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
              {selectedOrders.length} selected
            </span>
            <div className="all-orders-filters-actions-div-3" />
            <button className="bulk-btn">
              <Printer size={16} /> Print
            </button>
            <button className="bulk-btn">
              <Download size={16} /> Export
            </button>
            <button className="all-orders-delete bulk-btn">
              <Trash2 size={16} /> Delete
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
                {[
                  "Order ID",
                  "Customer",
                  "Phone",
                  "Status",
                  "Items",
                  "Total",
                  "Paid",
                  "Due",
                ].map((h) => (
                  <th key={h} className="all-orders-orders-table-th-2">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order, i) => {
                const s = STATUS_META[order.status];
                const isSelected = selectedOrders.includes(order.id);
                return (
                  <tr
                    key={order.id}
                    className="all-orders-orders-table-tr-2 order-row"
                    style={{ background: isSelected ? "#f0f9ff" : "white" }}
                  >
                    <td className="all-orders-orders-table-td">
                      <button
                        onClick={() => toggleOrder(order.id)}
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
                        {order.total.toLocaleString()} Birr
                      </span>
                    </td>
                    <td className="all-orders-orders-table-td">
                      <span className="all-orders-birr-2">
                        {order.paid.toLocaleString()} Birr
                      </span>
                    </td>
                    <td className="all-orders-orders-table-td">
                      <span
                        className="all-orders-orders-table-span-6"
                        style={{ color: order.due > 0 ? "#dc2626" : "#10b981" }}
                      >
                        {order.due > 0
                          ? `${order.due.toLocaleString()} Birr`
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
            <p className="all-orders-no-orders-found">No orders found</p>
            <p className="all-orders-try-adjusting-your">
              Try adjusting your filters or search query
            </p>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="all-orders-summary">
        <h3 className="all-orders-summary-for">
          Summary for{" "}
          {new Date(selectedDate).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </h3>
        <div className="all-orders-summary-div">
          {[
            {
              label: "Total Orders",
              value: summary.totalOrders,
              color: "#3b82f6",
            },
            {
              label: "Outstanding",
              value: summary.outstanding,
              color: "#f59e0b",
            },
            {
              label: "Total Revenue",
              value: `${summary.totalRevenue.toLocaleString()} Birr`,
              color: "#10b981",
            },
            {
              label: "Total Paid",
              value: `${summary.totalPaid.toLocaleString()} Birr`,
              color: "#10b981",
            },
            {
              label: "Total Due",
              value: `${summary.totalDue.toLocaleString()} Birr`,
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
