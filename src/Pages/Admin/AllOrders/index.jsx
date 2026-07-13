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
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .order-row { transition: all 0.15s; }
        .order-row:hover { background: #f8fafc !important; }
        .bulk-btn { padding:0.5rem 1rem; border-radius:10px; border:2px solid #e2e8f0; background:white; color:#475569; font-weight:600; font-size:0.875rem; cursor:pointer; display:flex; align-items:center; gap:0.5rem; font-family:'Inter',sans-serif; transition:all 0.15s; }
        .bulk-btn:hover { border-color:#1D4771; color:#1D4771; }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1
          style={{
            fontFamily: "'Plus Jakarta Sans',sans-serif",
            fontWeight: 800,
            fontSize: "1.875rem",
            color: "#0f172a",
            marginBottom: "0.5rem",
          }}
        >
          All Orders
        </h1>
        <p style={{ color: "#64748b", fontSize: "0.9375rem" }}>
          View and manage orders by date with bulk actions
        </p>
      </div>

      {/* Filters & Actions */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          padding: "1.5rem",
          border: "1px solid #e2e8f0",
          marginBottom: "1.5rem",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "1rem",
            marginBottom: "1.25rem",
            flexWrap: "wrap",
          }}
        >
          {/* Date picker */}
          <div style={{ flex: "0 0 200px" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "#475569",
                marginBottom: "0.375rem",
              }}
            >
              Date
            </label>
            <div style={{ position: "relative" }}>
              <Calendar
                size={16}
                style={{
                  position: "absolute",
                  left: "0.875rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                  pointerEvents: "none",
                }}
              />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.625rem 0.875rem 0.625rem 2.5rem",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: "10px",
                  fontSize: "0.9375rem",
                  fontFamily: "'Inter',sans-serif",
                  outline: "none",
                  transition: "all 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#54B6C3")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
              />
            </div>
          </div>

          {/* Status filter */}
          <div style={{ flex: "0 0 180px" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "#475569",
                marginBottom: "0.375rem",
              }}
            >
              Status
            </label>
            <div style={{ position: "relative" }}>
              <Filter
                size={16}
                style={{
                  position: "absolute",
                  left: "0.875rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                  pointerEvents: "none",
                }}
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.625rem 2.5rem 0.625rem 2.5rem",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: "10px",
                  fontSize: "0.9375rem",
                  fontFamily: "'Inter',sans-serif",
                  outline: "none",
                  appearance: "none",
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 0.75rem center",
                  transition: "all 0.2s",
                }}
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
          <div style={{ flex: 1, minWidth: "240px" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "#475569",
                marginBottom: "0.375rem",
              }}
            >
              Search
            </label>
            <div style={{ position: "relative" }}>
              <Search
                size={16}
                style={{
                  position: "absolute",
                  left: "0.875rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                  pointerEvents: "none",
                }}
              />
              <input
                placeholder="Order ID, customer, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.625rem 0.875rem 0.625rem 2.5rem",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: "10px",
                  fontSize: "0.9375rem",
                  fontFamily: "'Inter',sans-serif",
                  outline: "none",
                  transition: "all 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#54B6C3")}
                onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
              />
            </div>
          </div>
        </div>

        {/* Bulk actions */}
        {selectedOrders.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              padding: "1rem",
              background: "#f8fafc",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
            }}
          >
            <span
              style={{
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "#0f172a",
                display: "flex",
                alignItems: "center",
              }}
            >
              {selectedOrders.length} selected
            </span>
            <div style={{ flex: 1 }} />
            <button className="bulk-btn">
              <Printer size={16} /> Print
            </button>
            <button className="bulk-btn">
              <Download size={16} /> Export
            </button>
            <button
              className="bulk-btn"
              style={{ color: "#dc2626", borderColor: "#fecaca" }}
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        )}
      </div>

      {/* Orders table */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          marginBottom: "1.5rem",
        }}
      >
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr
                style={{
                  background: "#f8fafc",
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <th
                  style={{ padding: "1rem", textAlign: "left", width: "40px" }}
                >
                  <button
                    onClick={toggleAll}
                    style={{
                      border: "none",
                      background: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                    }}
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
                  <th
                    key={h}
                    style={{
                      padding: "1rem",
                      textAlign: "left",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      color: "#94a3b8",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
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
                    className="order-row"
                    style={{
                      borderBottom: "1px solid #f1f5f9",
                      background: isSelected ? "#f0f9ff" : "white",
                    }}
                  >
                    <td style={{ padding: "1rem" }}>
                      <button
                        onClick={() => toggleOrder(order.id)}
                        style={{
                          border: "none",
                          background: "none",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {isSelected ? (
                          <CheckSquare size={18} color="#1D4771" />
                        ) : (
                          <Square size={18} color="#cbd5e1" />
                        )}
                      </button>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span
                        style={{
                          fontFamily: "'Plus Jakarta Sans',sans-serif",
                          fontWeight: 700,
                          color: "#1D4771",
                          fontSize: "0.9375rem",
                        }}
                      >
                        {order.id}
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span
                        style={{
                          fontWeight: 600,
                          color: "#0f172a",
                          fontSize: "0.9375rem",
                        }}
                      >
                        {order.customer}
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span style={{ color: "#64748b", fontSize: "0.875rem" }}>
                        {order.phone}
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span
                        style={{
                          padding: "0.25rem 0.625rem",
                          borderRadius: "100px",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          background: s.bg,
                          color: s.color,
                          textTransform: "uppercase",
                          letterSpacing: "0.04em",
                        }}
                      >
                        {s.label}
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span style={{ color: "#475569", fontSize: "0.9375rem" }}>
                        {order.items}
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span
                        style={{
                          fontFamily: "'Plus Jakarta Sans',sans-serif",
                          fontWeight: 700,
                          color: "#0f172a",
                          fontSize: "0.9375rem",
                        }}
                      >
                        {order.total.toLocaleString()} Birr
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span
                        style={{
                          fontWeight: 600,
                          color: "#10b981",
                          fontSize: "0.9375rem",
                        }}
                      >
                        {order.paid.toLocaleString()} Birr
                      </span>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <span
                        style={{
                          fontWeight: 700,
                          color: order.due > 0 ? "#dc2626" : "#10b981",
                          fontSize: "0.9375rem",
                        }}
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
          <div
            style={{
              padding: "4rem 2rem",
              textAlign: "center",
              color: "#94a3b8",
            }}
          >
            <Package
              size={48}
              style={{ margin: "0 auto 1rem", opacity: 0.3 }}
            />
            <p style={{ fontSize: "1rem", fontWeight: 600 }}>No orders found</p>
            <p style={{ fontSize: "0.875rem", marginTop: "0.25rem" }}>
              Try adjusting your filters or search query
            </p>
          </div>
        )}
      </div>

      {/* Summary */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          padding: "1.5rem",
          border: "1px solid #e2e8f0",
        }}
      >
        <h3
          style={{
            fontFamily: "'Plus Jakarta Sans',sans-serif",
            fontWeight: 700,
            fontSize: "1rem",
            color: "#0f172a",
            marginBottom: "1.25rem",
          }}
        >
          Summary for{" "}
          {new Date(selectedDate).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "1.25rem",
          }}
        >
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
            <div
              key={i}
              style={{
                padding: "1rem",
                background: "#f8fafc",
                borderRadius: "12px",
                border: "1px solid #f1f5f9",
              }}
            >
              <p
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  marginBottom: "0.5rem",
                }}
              >
                {stat.label}
              </p>
              <p
                style={{
                  fontFamily: "'Plus Jakarta Sans',sans-serif",
                  fontWeight: 800,
                  color: stat.color,
                  fontSize: "1.375rem",
                }}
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
