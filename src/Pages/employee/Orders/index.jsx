import { useState } from "react";
import { ChevronLeft, ChevronRight, Search, Filter, Download, Plus, Calendar, Clock, Package, CheckCircle, Loader, XCircle } from "lucide-react";
import { OrderDetailsModal } from "../../../components/OrderDetailsModal";

export function Orders({ orders: propOrders, onStatusChange: propOnStatusChange, onOpenNewOrder }) {
  const [orders, setOrders] = useState(propOrders || []);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  
  // Pagination states for each section
  const [newOrdersPage, setNewOrdersPage] = useState(1);
  const [dueTodayPage, setDueTodayPage] = useState(1);
  const [washingPage, setWashingPage] = useState(1);
  const [readyPage, setReadyPage] = useState(1);
  const [deliveredPage, setDeliveredPage] = useState(1);

  const itemsPerPage = 5;

  const handleStatusChange = (orderId, newStatus) => {
    if (propOnStatusChange) {
      propOnStatusChange(orderId, newStatus);
    } else {
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
    }
  };

  // Filter orders by status
  const newOrders = orders.filter(o => o.status === "new");
  const dueToday = orders.filter(o => o.dueDate === "today");
  const washingOrders = orders.filter(o => o.status === "washing");
  const readyOrders = orders.filter(o => o.status === "ready");
  const deliveredOrders = orders.filter(o => o.status === "delivered");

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

  const OrderTable = ({ orders, currentPage, setCurrentPage, emptyMessage }) => {
    const totalPages = Math.ceil(orders.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentOrders = orders.slice(startIndex, endIndex);

    if (orders.length === 0) {
      return (
        <div className="empty-state">
          <Package size={48} />
          <p>{emptyMessage}</p>
        </div>
      );
    }

    return (
      <>
        <div className="orders-table-container">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Time</th>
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
                  className="table-row"
                >
                  <td>
                    <span className="order-id">{order.id}</span>
                  </td>
                  <td>
                    <div className="customer-info">
                      <span className="customer-name">{order.customer}</span>
                      <span className="customer-phone">{order.phone}</span>
                    </div>
                  </td>
                  <td>
                    <span className="order-items">{order.items}</span>
                  </td>
                  <td>
                    <span className="order-total">{order.total} Birr</span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`status-badge ${getStatusColor(order.status)}`}
                    >
                      <option value="new">New</option>
                      <option value="washing">Washing</option>
                      <option value="ready">Ready</option>
                      <option value="delivered">Delivered</option>
                      <option value="canceled">Canceled</option>
                    </select>
                  </td>
                  <td>
                    <span className="order-date">{order.date || "Today"}</span>
                  </td>
                  <td>
                    <span className="order-time">{order.time}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="pagination-btn"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="pagination-info">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="pagination-btn"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="orders-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');
        
        .orders-page {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          animation: fadeIn 0.6s ease-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .page-header {
          margin-bottom: 2rem;
          animation: slideDown 0.7s ease-out;
        }
        
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .header-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }
        
        .header-title-section h1 {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 2.25rem;
          font-weight: 800;
          background: linear-gradient(135deg, #1D4771 0%, #54B6C3 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
          letter-spacing: -0.02em;
        }
        
        .header-subtitle {
          color: #64748b;
          font-size: 1rem;
        }
        
        .header-actions {
          display: flex;
          gap: 0.75rem;
          align-items: center;
        }
        
        .action-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.9375rem;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
        }
        
        .action-btn.primary {
          background: linear-gradient(135deg, #1D4771, #54B6C3);
          color: white;
          box-shadow: 0 4px 12px rgba(29, 71, 113, 0.3);
        }
        
        .action-btn.primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(29, 71, 113, 0.4);
        }
        
        .action-btn.secondary {
          background: white;
          color: #64748b;
          border: 2px solid #e2e8f0;
        }
        
        .action-btn.secondary:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
        }
        
        .action-btn svg {
          width: 18px;
          height: 18px;
        }
        
        .search-filter-row {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
        }
        
        .search-box {
          flex: 1;
          position: relative;
        }
        
        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          pointer-events: none;
        }
        
        .search-input {
          width: 100%;
          padding: 0.875rem 1rem 0.875rem 2.75rem;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 0.9375rem;
          background: white;
          transition: all 0.2s ease;
        }
        
        .search-input:focus {
          outline: none;
          border-color: #54B6C3;
          box-shadow: 0 0 0 3px rgba(84, 182, 195, 0.1);
        }
        
        .filter-btn {
          padding: 0.875rem 1.25rem;
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          font-weight: 500;
          color: #64748b;
          transition: all 0.2s ease;
        }
        
        .filter-btn:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
        }
        
        .stats-overview {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
          animation: slideUp 0.7s ease-out 0.2s backwards;
        }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .stat-card {
          background: white;
          border-radius: 16px;
          padding: 1.5rem;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          gap: 1rem;
          transition: all 0.3s ease;
        }
        
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
        }
        
        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .stat-icon.new {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(59, 130, 246, 0.1));
          color: #3b82f6;
        }
        
        .stat-icon.washing {
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(245, 158, 11, 0.1));
          color: #f59e0b;
        }
        
        .stat-icon.ready {
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(16, 185, 129, 0.1));
          color: #10b981;
        }
        
        .stat-icon.delivered {
          background: linear-gradient(135deg, rgba(100, 116, 139, 0.15), rgba(100, 116, 139, 0.1));
          color: #64748b;
        }
        
        .stat-content h3 {
          font-size: 0.75rem;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.25rem;
        }
        
        .stat-content p {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 1.75rem;
          font-weight: 700;
          color: #1e293b;
        }
        
        .orders-section {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          margin-bottom: 2rem;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
          animation: slideUp 0.7s ease-out backwards;
        }
        
        .orders-section:nth-child(4) { animation-delay: 0.3s; }
        .orders-section:nth-child(5) { animation-delay: 0.4s; }
        .orders-section:nth-child(6) { animation-delay: 0.5s; }
        .orders-section:nth-child(7) { animation-delay: 0.6s; }
        .orders-section:nth-child(8) { animation-delay: 0.7s; }
        
        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #f1f5f9;
        }
        
        .section-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .section-title h2 {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 1.25rem;
          font-weight: 700;
          color: #0f172a;
        }
        
        .section-badge {
          padding: 0.375rem 0.75rem;
          border-radius: 100px;
          font-size: 0.875rem;
          font-weight: 700;
          background: #f1f5f9;
          color: #475569;
        }
        
        .section-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .section-icon.new {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
        }
        
        .section-icon.washing {
          background: linear-gradient(135deg, #f59e0b, #d97706);
        }
        
        .section-icon.ready {
          background: linear-gradient(135deg, #10b981, #059669);
        }
        
        .section-icon.delivered {
          background: linear-gradient(135deg, #64748b, #475569);
        }
        
        .section-icon.today {
          background: linear-gradient(135deg, #1D4771, #54B6C3);
        }
        
        .section-icon svg {
          width: 20px;
          height: 20px;
          color: white;
        }
        
        .orders-table-container {
          overflow-x: auto;
          border-radius: 12px;
          border: 1px solid #f1f5f9;
        }
        
        .orders-table {
          width: 100%;
          border-collapse: collapse;
        }
        
        .orders-table thead {
          background: linear-gradient(135deg, #f8fafc, #f1f5f9);
        }
        
        .orders-table th {
          padding: 1rem 1.25rem;
          text-align: left;
          font-size: 0.75rem;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 2px solid #e2e8f0;
        }
        
        .orders-table tbody tr {
          border-bottom: 1px solid #f1f5f9;
          transition: all 0.2s ease;
          cursor: pointer;
        }
        
        .orders-table tbody tr:hover {
          background: linear-gradient(135deg, rgba(29, 71, 113, 0.03), rgba(84, 182, 195, 0.03));
        }
        
        .orders-table tbody tr:last-child {
          border-bottom: none;
        }
        
        .orders-table td {
          padding: 1.25rem;
          font-size: 0.875rem;
        }
        
        .order-id {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 700;
          color: #0f172a;
          font-size: 0.9rem;
        }
        
        .customer-info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        
        .customer-name {
          font-weight: 600;
          color: #334155;
        }
        
        .customer-phone {
          color: #94a3b8;
          font-size: 0.8125rem;
        }
        
        .order-items {
          color: #64748b;
        }
        
        .order-total {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 700;
          color: #10b981;
        }
        
        .order-date {
          color: #64748b;
          font-size: 0.875rem;
        }
        
        .order-time {
          color: #94a3b8;
          font-size: 0.875rem;
        }
        
        .status-badge {
          padding: 0.5rem 1rem;
          border-radius: 100px;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .status-badge:focus {
          outline: none;
          box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.1);
        }
        
        .status-new {
          background: linear-gradient(135deg, #dbeafe, #bfdbfe);
          color: #1e40af;
        }
        
        .status-washing {
          background: linear-gradient(135deg, #fef3c7, #fde68a);
          color: #92400e;
        }
        
        .status-ready {
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          color: #065f46;
        }
        
        .status-delivered {
          background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
          color: #374151;
        }
        
        .status-canceled {
          background: linear-gradient(135deg, #fee2e2, #fecaca);
          color: #991b1b;
        }
        
        .pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1.5rem;
          padding: 0 0.5rem;
        }
        
        .pagination-btn {
          padding: 0.625rem;
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          color: #64748b;
        }
        
        .pagination-btn:hover:not(:disabled) {
          background: #f8fafc;
          border-color: #cbd5e1;
        }
        
        .pagination-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        
        .pagination-info {
          font-size: 0.875rem;
          color: #64748b;
          font-weight: 500;
        }
        
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem 2rem;
          color: #94a3b8;
        }
        
        .empty-state svg {
          margin-bottom: 1rem;
          opacity: 0.5;
        }
        
        .empty-state p {
          font-size: 0.9375rem;
          font-weight: 500;
        }
        
        @media (max-width: 768px) {
          .header-top {
            flex-direction: column;
          }
          
          .header-actions {
            width: 100%;
            flex-direction: column;
          }
          
          .action-btn {
            width: 100%;
            justify-content: center;
          }
          
          .search-filter-row {
            flex-direction: column;
          }
          
          .stats-overview {
            grid-template-columns: 1fr;
          }
          
          .orders-section {
            padding: 1.25rem;
          }
          
          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
          }
        }
      `}</style>

      <div className="page-header">
        <div className="header-top">
          <div className="header-title-section">
            <h1>Orders Management</h1>
            <p className="header-subtitle">Track and manage all your laundry orders</p>
          </div>
          <div className="header-actions">
            <button className="action-btn secondary">
              <Download />
              Export
            </button>
            <button className="action-btn primary" onClick={onOpenNewOrder}>
              <Plus />
              New Order
            </button>
          </div>
        </div>

        <div className="search-filter-row">
          <div className="search-box">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search orders by ID, customer name, or phone..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="filter-btn">
            <Filter size={20} />
            Filters
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon new">
            <Package size={24} />
          </div>
          <div className="stat-content">
            <h3>New Orders</h3>
            <p>{newOrders.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon washing">
            <Loader size={24} />
          </div>
          <div className="stat-content">
            <h3>In Washing</h3>
            <p>{washingOrders.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon ready">
            <CheckCircle size={24} />
          </div>
          <div className="stat-content">
            <h3>Ready</h3>
            <p>{readyOrders.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon delivered">
            <CheckCircle size={24} />
          </div>
          <div className="stat-content">
            <h3>Delivered</h3>
            <p>{deliveredOrders.length}</p>
          </div>
        </div>
      </div>

      {/* Due Today Section */}
      <div className="orders-section">
        <div className="section-header">
          <div className="section-title">
            <div className="section-icon today">
              <Calendar />
            </div>
            <div>
              <h2>Due Today</h2>
            </div>
          </div>
          <div className="section-badge">{dueToday.length} Orders</div>
        </div>
        <OrderTable
          orders={dueToday}
          currentPage={dueTodayPage}
          setCurrentPage={setDueTodayPage}
          emptyMessage="No orders due today"
        />
      </div>

      {/* New Orders Section */}
      <div className="orders-section">
        <div className="section-header">
          <div className="section-title">
            <div className="section-icon new">
              <Package />
            </div>
            <div>
              <h2>New Orders</h2>
            </div>
          </div>
          <div className="section-badge">{newOrders.length} Orders</div>
        </div>
        <OrderTable
          orders={newOrders}
          currentPage={newOrdersPage}
          setCurrentPage={setNewOrdersPage}
          emptyMessage="No new orders"
        />
      </div>

      {/* Washing Section */}
      <div className="orders-section">
        <div className="section-header">
          <div className="section-title">
            <div className="section-icon washing">
              <Loader />
            </div>
            <div>
              <h2>In Washing</h2>
            </div>
          </div>
          <div className="section-badge">{washingOrders.length} Orders</div>
        </div>
        <OrderTable
          orders={washingOrders}
          currentPage={washingPage}
          setCurrentPage={setWashingPage}
          emptyMessage="No orders in washing"
        />
      </div>

      {/* Ready Section */}
      <div className="orders-section">
        <div className="section-header">
          <div className="section-title">
            <div className="section-icon ready">
              <CheckCircle />
            </div>
            <div>
              <h2>Ready for Pickup</h2>
            </div>
          </div>
          <div className="section-badge">{readyOrders.length} Orders</div>
        </div>
        <OrderTable
          orders={readyOrders}
          currentPage={readyPage}
          setCurrentPage={setReadyPage}
          emptyMessage="No orders ready for pickup"
        />
      </div>

      {/* Delivered Section */}
      <div className="orders-section">
        <div className="section-header">
          <div className="section-title">
            <div className="section-icon delivered">
              <CheckCircle />
            </div>
            <div>
              <h2>Delivered</h2>
            </div>
          </div>
          <div className="section-badge">{deliveredOrders.length} Orders</div>
        </div>
        <OrderTable
          orders={deliveredOrders}
          currentPage={deliveredPage}
          setCurrentPage={setDeliveredPage}
          emptyMessage="No delivered orders"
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