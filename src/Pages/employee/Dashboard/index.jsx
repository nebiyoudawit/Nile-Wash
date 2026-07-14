import { useState, useEffect } from "react";

import { useNavigate } from "react-router";

import {
  ShoppingCart,
  Truck,
  Package,
  ChevronLeft,
  ChevronRight,
  Users,
  Wallet,
  CheckCircle,
} from "lucide-react";

import { OrderDetailsModal } from "../../../components/OrderDetailsModal";

import { StatusDropdown } from "../../../components/StatusDropdown";

import { StatusPill } from "../../../components/StatusPill";

export function Dashboard({
  orders: propOrders,

  onStatusChange: propOnStatusChange,

  onBulkStatusChange: propOnBulkStatusChange,

  onBulkDelete: propOnBulkDelete,

  onOpenNewOrder,

  onOpenPickup,

  onOpenTakePayment,
}) {
  const navigate = useNavigate();

  const [selectedOrders, setSelectedOrders] = useState([]);

  const [localOrders, setLocalOrders] = useState(propOrders || []);

  const [bulkAction, setBulkAction] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);


  useEffect(() => {
    if (propOrders) setLocalOrders(propOrders);
  }, [propOrders]);

  // Prefer parent-provided orders, fall back to local

  const orders = propOrders ?? localOrders;

  const itemsPerPage = 5;

  const totalPages = Math.max(1, Math.ceil(orders.length / itemsPerPage));

  const startIndex = (currentPage - 1) * itemsPerPage;

  const endIndex = startIndex + itemsPerPage;

  const currentOrders = orders.slice(startIndex, endIndex);

  const handleStatusChange = (orderId, newStatus) => {
    if (propOnStatusChange) {
      propOnStatusChange(orderId, newStatus);
    } else {
      setLocalOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order,
        ),
      );
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedOrders(currentOrders.map((order) => order.id));
    } else {
      setSelectedOrders([]);
    }
  };

  const handleSelectOrder = (orderId) => {
    setSelectedOrders((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId],
    );
  };

  const handleBulkAction = () => {
    if (!bulkAction || selectedOrders.length === 0) return;

    // Snapshot the ids NOW so a re-render mid-call can't break us

    const ids = [...selectedOrders];

    const action = bulkAction;

    if (action === "delete") {
      const ok = confirm(
        `Are you sure you want to delete ${ids.length} orders?`,
      );

      if (!ok) return;

      // Prefer a dedicated bulk-delete callback

      if (propOnBulkDelete) {
        propOnBulkDelete(ids);
      } else if (propOnStatusChange) {
        // Fallback: loop, but this is where your bug likely lives

        ids.forEach((id) => propOnStatusChange(id, "__delete__"));
      }

      // Always update local fallback so UI reflects the change

      setLocalOrders((prev) => prev.filter((order) => !ids.includes(order.id)));

      setSelectedOrders([]);

      setBulkAction("");

      return;
    }

    // Status change path (delivered / washing / ready / canceled)

    if (propOnBulkStatusChange) {
      propOnBulkStatusChange(ids, action);
    } else if (propOnStatusChange) {
      ids.forEach((id) => propOnStatusChange(id, action));
    }

    // Always update local fallback so UI reflects the change

    setLocalOrders((prev) =>
      prev.map((order) =>
        ids.includes(order.id) ? { ...order, status: action } : order,
      ),
    );

    setSelectedOrders([]);

    setBulkAction("");
  };

  const recentActivities = [
    {
      id: 1,

      type: "new_order",

      message: "New order received from Abebe Kebede",

      time: "5 mins ago",

      icon: ShoppingCart,

      color: "violet",
    },

    {
      id: 2,

      type: "status_change",

      message: "Order LS-05 marked as ready",

      time: "12 mins ago",

      icon: CheckCircle,

      color: "emerald",
    },

    {
      id: 3,

      type: "delivery",

      message: "Order LS-03 delivered to customer",

      time: "25 mins ago",

      icon: Truck,

      color: "blue",
    },

    {
      id: 4,

      type: "new_order",

      message: "New order received from Tigust Alemayehu",

      time: "1 hour ago",

      icon: ShoppingCart,

      color: "violet",
    },
  ];

  return (
    <div className="dashboard-container font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] animate-[fadeIn_0.6s_ease-out]">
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

      {/* Header */}

      <div className="mb-10 animate-[slideDown_0.7s_ease-out]">
        <h1
          className="font-['Plus_Jakarta_Sans',sans-serif] text-4xl font-extrabold mb-2 tracking-[-0.02em]"
          style={{
            background: "linear-gradient(135deg, #1D4771 0%, #54B6C3 100%)",

            WebkitBackgroundClip: "text",

            WebkitTextFillColor: "transparent",

            backgroundClip: "text",
          }}
        >
          Dashboard
        </h1>

        <p className="text-slate-500 text-base font-normal">
          Welcome back! Here's what's happening with your laundry service today.
        </p>
      </div>

      {/* Quick Actions */}

      <div className="mb-10 animate-[slideUp_0.7s_ease-out_0.3s_backwards]">
        <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
          Quick Actions
        </h2>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4 max-md:grid-cols-2">
          <button
            onClick={onOpenNewOrder}
            className="quick-action-btn group bg-white border-2 border-slate-200 rounded-2xl p-6 flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] relative overflow-hidden hover:-translate-y-0.5 hover:border-[#54B6C3] hover:shadow-[0_8px_24px_rgba(29,71,113,0.15)] before:content-[''] before:absolute before:inset-0 before:bg-[linear-gradient(135deg,rgba(29,71,113,0.05),rgba(84,182,195,0.05))] before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100"
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#1D4771] to-[#2a5f8f] shadow-[0_4px_12px_rgba(29,71,113,0.3)] transition-transform duration-300 group-hover:scale-110 [&_svg]:w-6 [&_svg]:h-6 [&_svg]:text-white">
              <ShoppingCart />
            </div>

            <span className="font-semibold text-slate-700 text-sm">
              New Order
            </span>
          </button>

          <button
            onClick={onOpenPickup}
            className="quick-action-btn group bg-white border-2 border-slate-200 rounded-2xl p-6 flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] relative overflow-hidden hover:-translate-y-0.5 hover:border-[#54B6C3] hover:shadow-[0_8px_24px_rgba(29,71,113,0.15)] before:content-[''] before:absolute before:inset-0 before:bg-[linear-gradient(135deg,rgba(29,71,113,0.05),rgba(84,182,195,0.05))] before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100"
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#54B6C3] to-[#3d8a96] shadow-[0_4px_12px_rgba(84,182,195,0.3)] transition-transform duration-300 group-hover:scale-110 [&_svg]:w-6 [&_svg]:h-6 [&_svg]:text-white">
              <Truck />
            </div>

            <span className="font-semibold text-slate-700 text-sm">Pickup</span>
          </button>

          <button
            onClick={() => navigate("/orders")}
            className="quick-action-btn group bg-white border-2 border-slate-200 rounded-2xl p-6 flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] relative overflow-hidden hover:-translate-y-0.5 hover:border-[#54B6C3] hover:shadow-[0_8px_24px_rgba(29,71,113,0.15)] before:content-[''] before:absolute before:inset-0 before:bg-[linear-gradient(135deg,rgba(29,71,113,0.05),rgba(84,182,195,0.05))] before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100"
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#10b981] to-[#059669] shadow-[0_4px_12px_rgba(16,185,129,0.3)] transition-transform duration-300 group-hover:scale-110 [&_svg]:w-6 [&_svg]:h-6 [&_svg]:text-white">
              <Package />
            </div>

            <span className="font-semibold text-slate-700 text-sm">
              All Orders
            </span>
          </button>

          <button
            onClick={() => navigate("/customer")}
            className="quick-action-btn group bg-white border-2 border-slate-200 rounded-2xl p-6 flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] relative overflow-hidden hover:-translate-y-0.5 hover:border-[#54B6C3] hover:shadow-[0_8px_24px_rgba(29,71,113,0.15)] before:content-[''] before:absolute before:inset-0 before:bg-[linear-gradient(135deg,rgba(29,71,113,0.05),rgba(84,182,195,0.05))] before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100"
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-[#f59e0b] to-[#d97706] shadow-[0_4px_12px_rgba(245,158,11,0.3)] transition-transform duration-300 group-hover:scale-110 [&_svg]:w-6 [&_svg]:h-6 [&_svg]:text-white">
              <Users />
            </div>

            <span className="font-semibold text-slate-700 text-sm">
              Customers
            </span>
          </button>

          <button
            onClick={onOpenTakePayment}
            className="quick-action-btn group bg-white border-2 border-slate-200 rounded-2xl p-6 flex flex-col items-center gap-3 cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] relative overflow-hidden hover:-translate-y-0.5 hover:border-[#54B6C3] hover:shadow-[0_8px_24px_rgba(29,71,113,0.15)] before:content-[''] before:absolute before:inset-0 before:bg-[linear-gradient(135deg,rgba(29,71,113,0.05),rgba(84,182,195,0.05))] before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100"
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 [&_svg]:w-6 [&_svg]:h-6 [&_svg]:text-white"
              style={{
                background: "linear-gradient(135deg, #8b5cf6, #7c3aed)",

                boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)",
              }}
            >
              <Wallet />
            </div>

            <span className="font-semibold text-slate-700 text-sm">
              Take Payment
            </span>
          </button>
        </div>
      </div>

      {/* Orders Section */}

      <div className="mb-10 animate-[slideUp_0.7s_ease-out_0.5s_backwards]">
        <div className="flex justify-between items-center mb-5 flex-wrap gap-4 max-md:flex-col max-md:items-start">
          <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold text-slate-900 flex items-center gap-2">
            Today's Orders
            <span className="text-slate-400 text-sm font-normal">
              (Due for Today)
            </span>
          </h2>

          {selectedOrders.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="px-4 py-2 bg-[rgba(84,182,195,0.15)] text-[#1D4771] rounded-lg text-sm font-semibold">
                {selectedOrders.length} selected
              </span>

              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="px-4 py-2.5 border-2 border-slate-200 rounded-[10px] text-sm font-medium text-slate-700 bg-white cursor-pointer transition-all duration-200 focus:outline-none focus:border-[#54B6C3] focus:shadow-[0_0_0_3px_rgba(84,182,195,0.1)]"
              >
                <option value="">Bulk Actions</option>

                <option value="delivered">Mark as Delivered</option>

                <option value="washing">Mark as Washing</option>

                <option value="ready">Mark as Ready</option>

                <option value="canceled">Cancel Orders</option>

                <option value="delete">Delete Orders</option>
              </select>

              <button
                onClick={handleBulkAction}
                disabled={!bulkAction}
                className="px-6 py-2.5 text-white border-none rounded-[10px] font-semibold text-sm cursor-pointer transition-all duration-300 bg-gradient-to-br from-[#1D4771] to-[#54B6C3] hover:-translate-y-px hover:shadow-[0_6px_20px_rgba(29,71,113,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Apply
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-[20px] overflow-visble shadow-[0_1px_3px_rgba(0,0,0,0.04),0_10px_30px_rgba(0,0,0,0.03)] border border-slate-200/80 max-md:overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gradient-to-br from-slate-50 to-slate-100">
              <tr>
                <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider border-b-2 border-slate-200">
                  <input
                    type="checkbox"
                    checked={
                      selectedOrders.length === currentOrders.length &&
                      currentOrders.length > 0
                    }
                    onChange={handleSelectAll}
                    className="w-[18px] h-[18px] border-2 border-slate-300 rounded-md cursor-pointer transition-all duration-200 accent-[#1D4771] checked:border-[#1D4771]"
                  />
                </th>

                <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider border-b-2 border-slate-200">
                  Order ID
                </th>

                <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider border-b-2 border-slate-200">
                  Customer
                </th>

                <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider border-b-2 border-slate-200">
                  Items
                </th>

                <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider border-b-2 border-slate-200">
                  Total
                </th>

                <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider border-b-2 border-slate-200">
                  Status
                </th>

                <th className="p-4 text-left text-xs font-bold text-slate-600 uppercase tracking-wider border-b-2 border-slate-200">
                  Time
                </th>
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
                  className={`border-b border-slate-100 transition-all duration-200 cursor-pointer hover:bg-[linear-gradient(135deg,rgba(29,71,113,0.03),rgba(84,182,195,0.03))] ${
                    selectedOrders.includes(order.id)
                      ? "bg-[linear-gradient(135deg,rgba(29,71,113,0.08),rgba(84,182,195,0.08))]"
                      : ""
                  }`}
                >
                  <td
                    className="p-5 text-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={selectedOrders.includes(order.id)}
                      onChange={() => handleSelectOrder(order.id)}
                      className="w-[18px] h-[18px] border-2 border-slate-300 rounded-md cursor-pointer transition-all duration-200 accent-[#1D4771] checked:border-[#1D4771]"
                    />
                  </td>

                  <td className="p-5 text-sm">
                    <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-slate-900 text-[0.9rem]">
                      {order.id}
                    </span>
                  </td>

                  <td className="p-5 text-sm">
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-slate-700">
                        {order.customer}
                      </span>

                      <span className="text-slate-400 text-xs">
                        {order.phone}
                      </span>
                    </div>
                  </td>

                  <td className="p-5 text-sm">
                    <span className="text-slate-500">{order.items}</span>
                  </td>

                  <td className="p-5 text-sm">
                    <span className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-emerald-500">
                      {order.total} Birr
                    </span>
                  </td>

                  <td
                    className="p-5 text-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <StatusDropdown
                      value={order.status}
                      onChange={(newStatus) =>
                        handleStatusChange(order.id, newStatus)
                      }
                    />
                  </td>

                  <td className="p-5 text-sm">
                    <span className="text-slate-500 text-sm">{order.time}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}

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
      </div>

      {/* Recent Activity */}

      <div className="bg-white rounded-[20px] p-8 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_10px_30px_rgba(0,0,0,0.03)] border border-slate-200/80 animate-[slideUp_0.7s_ease-out_0.7s_backwards]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold text-slate-900 flex items-center gap-2">
            Recent Activity
          </h2>

          <span className="text-xs text-slate-400 font-medium">
            Last updated: just now
          </span>
        </div>

        <div className="flex flex-col gap-5">
          {recentActivities.map((activity) => {
            const Icon = activity.icon;

            const colorMap = {
              violet:
                "bg-[linear-gradient(135deg,rgba(29,71,113,0.15),rgba(29,71,113,0.1))] [&_svg]:text-[#1D4771]",

              emerald:
                "bg-[linear-gradient(135deg,#d1fae5,#a7f3d0)] [&_svg]:text-[#059669]",

              blue: "bg-[linear-gradient(135deg,rgba(84,182,195,0.2),rgba(84,182,195,0.15))] [&_svg]:text-[#54B6C3]",
            };

            return (
              <div
                key={activity.id}
                className="flex gap-4 items-start p-3 rounded-xl transition-colors duration-200 hover:bg-slate-50"
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 [&_svg]:w-5 [&_svg]:h-5 ${colorMap[activity.color]}`}
                >
                  <Icon />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-slate-700 font-medium mb-1">
                    {activity.message}
                  </p>

                  <p className="text-slate-400 text-xs">{activity.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <OrderDetailsModal
        isOpen={showOrderDetailsModal}
        onClose={() => setShowOrderDetailsModal(false)}
        order={selectedOrder}
      />
    </div>
  );
}
