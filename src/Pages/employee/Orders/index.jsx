import { useState, useEffect } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  Download,
  Plus,
  Calendar,
  Clock,
  Package,
  CheckCircle,
  Loader,
  XCircle,
} from "lucide-react";

import { OrderDetailsModal } from "../../../components/OrderDetailsModal";

import { StatusDropdown } from "../../../components/StatusDropdown";

import { StatusPill } from "../../../components/StatusPill";

export function Orders({
  orders: propOrders,

  onStatusChange: propOnStatusChange,

  onBulkStatusChange: propOnBulkStatusChange,

  onOpenNewOrder,
}) {
  const [orders, setOrders] = useState(propOrders || []);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  const [activeTab, setActiveTab] = useState("all");

  // ✅ Per-table selected ids for bulk actions

  const [dueTodaySelected, setDueTodaySelected] = useState([]);

  const [newOrdersSelected, setNewOrdersSelected] = useState([]);

  const [washingSelected, setWashingSelected] = useState([]);

  const [readySelected, setReadySelected] = useState([]);

  const [deliveredSelected, setDeliveredSelected] = useState([]);

  const [canceledSelected, setCanceledSelected] = useState([]);

  const [newOrdersPage, setNewOrdersPage] = useState(1);

  const [dueTodayPage, setDueTodayPage] = useState(1);

  const [washingPage, setWashingPage] = useState(1);

  const [readyPage, setReadyPage] = useState(1);

  const [deliveredPage, setDeliveredPage] = useState(1);

  const [canceledPage, setCanceledPage] = useState(1);

  const itemsPerPage = 5;

  // ✅ Sync local state when propOrders changes

  useEffect(() => {
    if (propOrders) setOrders(propOrders);
  }, [propOrders]);

  // ✅ Reset per-table selections when the underlying data changes

  useEffect(() => {
    setDueTodaySelected([]);

    setNewOrdersSelected([]);

    setWashingSelected([]);

    setReadySelected([]);

    setDeliveredSelected([]);

    setCanceledSelected([]);
  }, [orders]);

  const handleStatusChange = (orderId, newStatus) => {
    if (propOnStatusChange) {
      propOnStatusChange(orderId, newStatus);
    } else {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order,
        ),
      );
    }
  };

  // ✅ Generic bulk action handler factory

  const makeBulkHandler = (ids, setter) => (newStatus) => {
    if (!ids.length) return;

    if (propOnBulkStatusChange) {
      propOnBulkStatusChange(ids, newStatus);
    } else {
      setOrders((prev) =>
        prev.map((o) => (ids.includes(o.id) ? { ...o, status: newStatus } : o)),
      );
    }

    setter([]);
  };

  const newOrders = orders.filter((o) => o.status === "new");

  const dueToday = orders.filter((o) => o.dueDate === "today");

  const washingOrders = orders.filter((o) => o.status === "washing");

  const readyOrders = orders.filter((o) => o.status === "ready");

  const deliveredOrders = orders.filter((o) => o.status === "delivered");

  const canceledOrders = orders.filter((o) => o.status === "canceled");

  const getStatusColor = (status) => {
    switch (status) {
      case "new":
        return "status-new";

      case "washing":
        return "status-washing";

      case "ready":
        return "status-ready";

      case "delivered":
        return "status-delivered";

      case "canceled":
        return "status-canceled";

      default:
        return "status-new";
    }
  };

  // Shared cell class for order tables

  const td = "p-5 text-sm";

  const th =
    "p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider border-b-2 border-slate-200";

  // ✅ Reusable table with per-table bulk actions

  const OrderTable = ({
    orders,

    currentPage,

    setCurrentPage,

    emptyMessage,

    selectedIds = [],

    setSelectedIds = () => {},

    showCheckbox = true,

    showBulkActions = true,

    statusAlign = "down",
  }) => {
    const totalPages = Math.ceil(orders.length / itemsPerPage);

    const startIndex = (currentPage - 1) * itemsPerPage;

    const endIndex = startIndex + itemsPerPage;

    const currentOrders = orders.slice(startIndex, endIndex);

    const allOnPageSelected =
      currentOrders.length > 0 &&
      currentOrders.every((o) => selectedIds.includes(o.id));

    const handleSelectAll = (e) => {
      if (e.target.checked) {
        setSelectedIds([
          ...new Set([...selectedIds, ...currentOrders.map((o) => o.id)]),
        ]);
      } else {
        setSelectedIds(
          selectedIds.filter((id) => !currentOrders.some((o) => o.id === id)),
        );
      }
    };

    const handleSelectOne = (id) => {
      setSelectedIds(
        selectedIds.includes(id)
          ? selectedIds.filter((x) => x !== id)
          : [...selectedIds, id],
      );
    };

    const handleBulkApply = (newStatus) => {
      if (propOnBulkStatusChange) {
        propOnBulkStatusChange(selectedIds, newStatus);
      } else {
        setOrders((prev) =>
          prev.map((o) =>
            selectedIds.includes(o.id) ? { ...o, status: newStatus } : o,
          ),
        );
      }

      setSelectedIds([]);
    };

    if (orders.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 px-8 text-slate-400">
          <Package size={48} className="mb-4 opacity-50" />

          <p className="text-[0.9375rem] font-medium">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <>
        {/* ✅ Per-table bulk action bar */}

        {showBulkActions && selectedIds.length > 0 && (
          <div className="flex items-center gap-3 mb-4 p-3 bg-[rgba(84,182,195,0.1)] rounded-xl border border-[rgba(84,182,195,0.3)]">
            <span className="px-3 py-1.5 bg-white text-[#1D4771] rounded-lg text-sm font-semibold border border-[rgba(84,182,195,0.4)]">
              {selectedIds.length} selected
            </span>

            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) handleBulkApply(e.target.value);

                e.target.value = "";
              }}
              className="px-4 py-2 border-2 border-slate-200 rounded-[10px] text-sm font-medium text-slate-700 bg-white cursor-pointer transition-all duration-200 focus:outline-none focus:border-[#54B6C3] focus:shadow-[0_0_0_3px_rgba(84,182,195,0.1)]"
            >
              <option value="">Bulk Actions</option>

              <option value="new">Mark as New</option>

              <option value="washing">Mark as Washing</option>

              <option value="ready">Mark as Ready</option>

              <option value="delivered">Mark as Delivered</option>

              <option value="canceled">Cancel Orders</option>
            </select>

            <button
              onClick={() => setSelectedIds([])}
              className="px-4 py-2 text-sm font-semibold text-slate-600 bg-white border-2 border-slate-200 rounded-[10px] hover:bg-slate-50 transition-colors"
            >
              Clear
            </button>
          </div>
        )}

        <div className="overflow-visble rounded-xl border border-slate-100">
          <table className="w-full border-collapse">
            <thead className="bg-gradient-to-br from-slate-50 to-slate-100">
              <tr>
                {showCheckbox && (
                  <th className={th}>
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={handleSelectAll}
                      className="w-[18px] h-[18px] border-2 border-slate-300 rounded-md cursor-pointer accent-[#1D4771]"
                    />
                  </th>
                )}

                <th className={th}>Order ID</th>

                <th className={th}>Customer</th>

                <th className={th}>Items</th>

                <th className={th}>Total</th>

                <th className={th}>Status</th>

                <th className={th}>Date</th>

                <th className={th}>Time</th>
              </tr>
            </thead>

            <tbody>
              {currentOrders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => {
                    setSelectedOrder(order);

                    setShowOrderDetailsModal(true);
                  }}
                  className={`border-b border-slate-100 transition-all duration-200 cursor-pointer last:border-b-0 hover:bg-[linear-gradient(135deg,rgba(29,71,113,0.03),rgba(84,182,195,0.03))] ${
                    selectedIds.includes(order.id)
                      ? "bg-[linear-gradient(135deg,rgba(29,71,113,0.08),rgba(84,182,195,0.08))]"
                      : ""
                  }`}
                >
                  {showCheckbox && (
                    <td className={td} onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(order.id)}
                        onChange={() => handleSelectOne(order.id)}
                        className="w-[18px] h-[18px] border-2 border-slate-300 rounded-md cursor-pointer accent-[#1D4771]"
                      />
                    </td>
                  )}

                  <td className={td}>
                    <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 text-[0.9rem]">
                      {order.id}
                    </span>
                  </td>

                  <td className={td}>
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-slate-700">
                        {order.customer}
                      </span>

                      <span className="text-slate-400 text-[0.8125rem]">
                        {order.phone}
                      </span>
                    </div>
                  </td>

                  <td className={td}>
                    <span className="text-slate-500">{order.items}</span>
                  </td>

                  <td className={td}>
                    <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-emerald-500">
                      {order.total} Birr
                    </span>
                  </td>

                  <td className={td} onClick={(e) => e.stopPropagation()}>
                    <StatusDropdown
                      value={order.status}
                      onChange={(newStatus) =>
                        handleStatusChange(order.id, newStatus)
                      }
                      align={statusAlign}
                    />
                  </td>

                  <td className={td}>
                    <span className="text-slate-500 text-sm">
                      {order.date || "Today"}
                    </span>
                  </td>

                  <td className={td}>
                    <span className="text-slate-400 text-sm">{order.time}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-6 px-2">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2.5 bg-white border-2 border-slate-200 rounded-[10px] cursor-pointer transition-all duration-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm text-slate-500 font-medium">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2.5 bg-white border-2 border-slate-200 rounded-[10px] cursor-pointer transition-all duration-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </>
    );
  };

  // Reusable section icon styles (matches original gradients)

  const sectionIconClass = {
    new: "bg-gradient-to-br from-blue-500 to-blue-600",

    washing: "bg-gradient-to-br from-amber-500 to-amber-600",

    ready: "bg-gradient-to-br from-emerald-500 to-emerald-600",

    delivered: "bg-gradient-to-br from-slate-500 to-slate-600",

    canceled: "bg-gradient-to-br from-red-500 to-red-600",

    today: "bg-gradient-to-br from-[#1D4771] to-[#54B6C3]",
  };

  // ✅ Reusable clickable stat card that scrolls to its section

  const StatCard = ({
    icon: Icon,
    iconBg,
    iconColor,
    label,
    count,
    sectionId,
  }) => {
    const handleClick = () => {
      if (!sectionId) return;

      const el = document.getElementById(`section-${sectionId}`);

      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={!sectionId}
        className={`text-left bg-white rounded-2xl p-6 border border-slate-200 flex items-center gap-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] w-full ${
          sectionId ? "cursor-pointer" : "cursor-default"
        }`}
      >
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg} ${iconColor}`}
        >
          <Icon size={24} />
        </div>

        <div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            {label}
          </h3>

          <p className="font-['Plus_Jakarta_Sans',sans-serif] text-[1.75rem] font-bold text-slate-800">
            {count}
          </p>
        </div>
      </button>
    );
  };

  return (
    <div className="orders-page font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] animate-[fadeIn_0.6s_ease-out]">
      <style>{`


        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');


        @keyframes fadeIn {


          from { opacity: 0; transform: translateY(10px); }


          to { opacity: 1; transform: translateY(0); }


        }


        @keyframes slideDown {


          from { opacity: 0; transform: translateY(-20px); }


          to { opacity: 1; transform: translateY(0); }


        }


        @keyframes slideUp {


          from { opacity: 0; transform: translateY(20px); }


          to { opacity: 1; transform: translateY(0); }


        }


      `}</style>

      {/* Page Header */}

      <div className="mb-8 animate-[slideDown_0.7s_ease-out]">
        <div className="flex justify-between items-start mb-6 flex-wrap gap-4 max-md:flex-col">
          <div>
            <h1
              className="font-['Plus_Jakarta_Sans',sans-serif] text-4xl font-extrabold mb-2 tracking-[-0.02em]"
              style={{
                background: "linear-gradient(135deg, #1D4771 0%, #54B6C3 100%)",

                WebkitBackgroundClip: "text",

                WebkitTextFillColor: "transparent",

                backgroundClip: "text",
              }}
            >
              Orders Management
            </h1>

            <p className="text-slate-500 text-base">
              Track and manage all your laundry orders
            </p>
          </div>

          <div className="flex gap-3 items-center max-md:w-full max-md:flex-col">
            <button className="action-btn flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-[0.9375rem] cursor-pointer transition-all duration-300 border-none bg-white text-slate-500 border-2 border-slate-200 hover:bg-slate-50 hover:border-slate-300 [&_svg]:w-[18px] [&_svg]:h-[18px] max-md:w-full max-md:justify-center">
              <Download />
              Export
            </button>

            <button
              onClick={onOpenNewOrder}
              className="action-btn flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-[0.9375rem] cursor-pointer transition-all duration-300 border-none text-white bg-gradient-to-br from-[#1D4771] to-[#54B6C3] shadow-[0_4px_12px_rgba(29,71,113,0.3)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(29,71,113,0.4)] [&_svg]:w-[18px] [&_svg]:h-[18px] max-md:w-full max-md:justify-center"
            >
              <Plus />
              New Order
            </button>
          </div>
        </div>

        <div className="flex gap-4 mb-8 max-md:flex-col">
          <div className="flex-1 relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />

            <input
              type="text"
              placeholder="Search orders by ID, customer name, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full py-3.5 pl-11 pr-4 border-2 border-slate-200 rounded-xl text-[0.9375rem] bg-white transition-all duration-200 placeholder:text-slate-400 focus:outline-none focus:border-[#54B6C3] focus:shadow-[0_0_0_3px_rgba(84,182,195,0.1)]"
            />
          </div>

          <button className="px-5 py-3.5 bg-white border-2 border-slate-200 rounded-xl flex items-center gap-2 cursor-pointer font-medium text-slate-500 transition-all duration-200 hover:bg-slate-50 hover:border-slate-300">
            <Filter size={20} />
            Filters
          </button>
        </div>
      </div>

      {/* ✅ Stats Overview — cards double as jump-to-section buttons */}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 mb-8 animate-[slideUp_0.7s_ease-out_0.2s_backwards] max-md:grid-cols-1">
        <StatCard
          icon={Package}
          iconBg="bg-[linear-gradient(135deg,rgba(59,130,246,0.15),rgba(59,130,246,0.1))]"
          iconColor="text-blue-500"
          label="New Orders"
          count={newOrders.length}
          sectionId="new"
        />

        <StatCard
          icon={Loader}
          iconBg="bg-[linear-gradient(135deg,rgba(245,158,11,0.15),rgba(245,158,11,0.1))]"
          iconColor="text-amber-500"
          label="In Washing"
          count={washingOrders.length}
          sectionId="washing"
        />

        <StatCard
          icon={CheckCircle}
          iconBg="bg-[linear-gradient(135deg,rgba(16,185,129,0.15),rgba(16,185,129,0.1))]"
          iconColor="text-emerald-500"
          label="Ready"
          count={readyOrders.length}
          sectionId="ready"
        />

        <StatCard
          icon={CheckCircle}
          iconBg="bg-[linear-gradient(135deg,rgba(100,116,139,0.15),rgba(100,116,139,0.1))]"
          iconColor="text-slate-500"
          label="Delivered"
          count={deliveredOrders.length}
          sectionId="delivered"
        />

        <StatCard
          icon={XCircle}
          iconBg="bg-[linear-gradient(135deg,rgba(239,68,68,0.15),rgba(239,68,68,0.1))]"
          iconColor="text-red-500"
          label="Canceled"
          count={canceledOrders.length}
          sectionId="canceled"
        />
      </div>

      {/* Due Today Section */}

      <div
        id="section-due-today"
        className="scroll-mt-4 bg-white rounded-[20px] p-8 mb-8 border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] animate-[slideUp_0.7s_ease-out_0.3s_backwards] max-md:p-5"
      >
        <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-slate-100 max-md:flex-col max-md:items-start max-md:gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-[10px] flex items-center justify-center [&_svg]:w-5 [&_svg]:h-5 [&_svg]:text-white ${sectionIconClass.today}`}
            >
              <Calendar />
            </div>

            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-slate-900">
              Due Today
            </h2>
          </div>

          <div className="px-3 py-1.5 rounded-[100px] text-sm font-bold bg-slate-100 text-slate-600">
            {dueToday.length} Orders
          </div>
        </div>

        <OrderTable
          orders={dueToday}
          currentPage={dueTodayPage}
          setCurrentPage={setDueTodayPage}
          emptyMessage="No orders due today"
          selectedIds={dueTodaySelected}
          setSelectedIds={setDueTodaySelected}
        />
      </div>

      {/* New Orders Section */}

      <div
        id="section-new"
        className="scroll-mt-4 bg-white rounded-[20px] p-8 mb-8 border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] animate-[slideUp_0.7s_ease-out_0.4s_backwards] max-md:p-5"
      >
        <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-slate-100 max-md:flex-col max-md:items-start max-md:gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-[10px] flex items-center justify-center [&_svg]:w-5 [&_svg]:h-5 [&_svg]:text-white ${sectionIconClass.new}`}
            >
              <Package />
            </div>

            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-slate-900">
              New Orders
            </h2>
          </div>

          <div className="px-3 py-1.5 rounded-[100px] text-sm font-bold bg-slate-100 text-slate-600">
            {newOrders.length} Orders
          </div>
        </div>

        <OrderTable
          orders={newOrders}
          currentPage={newOrdersPage}
          setCurrentPage={setNewOrdersPage}
          emptyMessage="No new orders"
          selectedIds={newOrdersSelected}
          setSelectedIds={setNewOrdersSelected}
        />
      </div>

      {/* Washing Section */}

      <div
        id="section-washing"
        className="scroll-mt-4 bg-white rounded-[20px] p-8 mb-8 border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] animate-[slideUp_0.7s_ease-out_0.5s_backwards] max-md:p-5"
      >
        <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-slate-100 max-md:flex-col max-md:items-start max-md:gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-[10px] flex items-center justify-center [&_svg]:w-5 [&_svg]:h-5 [&_svg]:text-white ${sectionIconClass.washing}`}
            >
              <Loader />
            </div>

            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-slate-900">
              In Washing
            </h2>
          </div>

          <div className="px-3 py-1.5 rounded-[100px] text-sm font-bold bg-slate-100 text-slate-600">
            {washingOrders.length} Orders
          </div>
        </div>

        <OrderTable
          orders={washingOrders}
          currentPage={washingPage}
          setCurrentPage={setWashingPage}
          emptyMessage="No orders in washing"
          selectedIds={washingSelected}
          setSelectedIds={setWashingSelected}
        />
      </div>

      {/* Ready Section */}

      <div
        id="section-ready"
        className="scroll-mt-4 bg-white rounded-[20px] p-8 mb-8 border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] animate-[slideUp_0.7s_ease-out_0.6s_backwards] max-md:p-5"
      >
        <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-slate-100 max-md:flex-col max-md:items-start max-md:gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-[10px] flex items-center justify-center [&_svg]:w-5 [&_svg]:h-5 [&_svg]:text-white ${sectionIconClass.ready}`}
            >
              <CheckCircle />
            </div>

            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-slate-900">
              Ready for Pickup
            </h2>
          </div>

          <div className="px-3 py-1.5 rounded-[100px] text-sm font-bold bg-slate-100 text-slate-600">
            {readyOrders.length} Orders
          </div>
        </div>

        <OrderTable
          orders={readyOrders}
          currentPage={readyPage}
          setCurrentPage={setReadyPage}
          emptyMessage="No orders ready for pickup"
          selectedIds={readySelected}
          setSelectedIds={setReadySelected}
        />
      </div>

      {/* Delivered Section */}

      <div
        id="section-delivered"
        className="scroll-mt-4 bg-white rounded-[20px] p-8 mb-8 border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] animate-[slideUp_0.7s_ease-out_0.7s_backwards] max-md:p-5"
      >
        <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-slate-100 max-md:flex-col max-md:items-start max-md:gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-[10px] flex items-center justify-center [&_svg]:w-5 [&_svg]:h-5 [&_svg]:text-white ${sectionIconClass.delivered}`}
            >
              <CheckCircle />
            </div>

            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-slate-900">
              Delivered
            </h2>
          </div>

          <div className="px-3 py-1.5 rounded-[100px] text-sm font-bold bg-slate-100 text-slate-600">
            {deliveredOrders.length} Orders
          </div>
        </div>

        <OrderTable
          orders={deliveredOrders}
          currentPage={deliveredPage}
          setCurrentPage={setDeliveredPage}
          emptyMessage="No delivered orders"
          selectedIds={deliveredSelected}
          setSelectedIds={setDeliveredSelected}
          statusAlign="up"
        />
      </div>

      {/* Canceled Section */}

      <div
        id="section-canceled"
        className="scroll-mt-4 bg-white rounded-[20px] p-8 mb-8 border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)] animate-[slideUp_0.7s_ease-out_0.8s_backwards] max-md:p-5"
      >
        <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-slate-100 max-md:flex-col max-md:items-start max-md:gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-[10px] flex items-center justify-center [&_svg]:w-5 [&_svg]:h-5 [&_svg]:text-white ${sectionIconClass.canceled}`}
            >
              <XCircle />
            </div>

            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold text-slate-900">
              Canceled
            </h2>
          </div>

          <div className="px-3 py-1.5 rounded-[100px] text-sm font-bold bg-slate-100 text-slate-600">
            {canceledOrders.length} Orders
          </div>
        </div>

        <OrderTable
          orders={canceledOrders}
          currentPage={canceledPage}
          setCurrentPage={setCanceledPage}
          emptyMessage="No canceled orders"
          selectedIds={canceledSelected}
          setSelectedIds={setCanceledSelected}
          statusAlign="up"
        />
      </div>

      {/* Order Details Modal */}

      <OrderDetailsModal
        isOpen={showOrderDetailsModal}
        onClose={() => setShowOrderDetailsModal(false)}
        order={selectedOrder}
      />
    </div>
  );
}
