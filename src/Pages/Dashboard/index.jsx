import { useState } from "react";
import { useNavigate } from "react-router";
import { ShoppingCart, Truck, Package, DollarSign, CheckCircle, Clock, TrendingUp, ChevronLeft, ChevronRight, ArrowUpRight, Users, Sparkles, Activity, Wallet } from "lucide-react";
import { OrderDetailsModal } from "../../components/OrderDetailsModal";

export function Dashboard({ orders: propOrders, onStatusChange: propOnStatusChange, onOpenNewOrder, onOpenPickup, onOpenTakePayment }) {
  const navigate = useNavigate();
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [orders, setOrders] = useState(propOrders || []);
  const [bulkAction, setBulkAction] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  
  const itemsPerPage = 5;

  // Calculate pagination
  const totalPages = Math.ceil(orders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentOrders = orders.slice(startIndex, endIndex);

  // Use prop handler if available, otherwise use local state
  const handleStatusChange = (orderId, newStatus) => {
    if (propOnStatusChange) {
      propOnStatusChange(orderId, newStatus);
    } else {
      setOrders(orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedOrders(currentOrders.map(order => order.id));
    } else {
      setSelectedOrders([]);
    }
  };

  const handleSelectOrder = (orderId) => {
    if (selectedOrders.includes(orderId)) {
      setSelectedOrders(selectedOrders.filter(id => id !== orderId));
    } else {
      setSelectedOrders([...selectedOrders, orderId]);
    }
  };

  const handleBulkAction = () => {
    if (!bulkAction || selectedOrders.length === 0) return;

    if (bulkAction === "delete") {
      if (confirm(`Are you sure you want to delete ${selectedOrders.length} orders?`)) {
        setOrders(orders.filter(order => !selectedOrders.includes(order.id)));
        setSelectedOrders([]);
        setBulkAction("");
      }
    } else {
      // Change status for all selected orders
      setOrders(orders.map(order => 
        selectedOrders.includes(order.id) ? { ...order, status: bulkAction } : order
      ));
      setSelectedOrders([]);
      setBulkAction("");
    }
  };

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

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      icon: Package,
      gradient: "from-[#1D4771] to-[#2a5f8f]",
      change: "+12%",
      changeType: "positive"
    },
    {
      title: "Revenue Today",
      value: `${orders.reduce((sum, order) => sum + order.total, 0)}`,
      suffix: "Birr",
      icon: DollarSign,
      gradient: "from-[#54B6C3] to-[#3d8a96]",
      change: "+8.2%",
      changeType: "positive"
    },
    {
      title: "Ready for Pickup",
      value: orders.filter(o => o.status === "ready").length,
      icon: CheckCircle,
      gradient: "from-[#10b981] to-[#059669]",
      change: "3 pending",
      changeType: "neutral"
    }
  ];

  // Recent activities
  const recentActivities = [
    {
      id: 1,
      type: "new_order",
      message: "New order received from Abebe Kebede",
      time: "5 mins ago",
      icon: ShoppingCart,
      color: "violet"
    },
    {
      id: 2,
      type: "status_change",
      message: "Order LS-05 marked as ready",
      time: "12 mins ago",
      icon: CheckCircle,
      color: "emerald"
    },
    {
      id: 3,
      type: "delivery",
      message: "Order LS-03 delivered to customer",
      time: "25 mins ago",
      icon: Truck,
      color: "blue"
    },
    {
      id: 4,
      type: "new_order",
      message: "New order received from Tigist Alemayehu",
      time: "1 hour ago",
      icon: ShoppingCart,
      color: "violet"
    },
  ];

  return (
    <div className="dashboard-container">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');
        
        .dashboard-container {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          animation: fadeIn 0.6s ease-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .dashboard-header {
          margin-bottom: 2.5rem;
          animation: slideDown 0.7s ease-out;
        }
        
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .dashboard-title {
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
        
        .dashboard-subtitle {
          color: #64748b;
          font-size: 1rem;
          font-weight: 400;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2.5rem;
        }
        
        .stat-card {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          position: relative;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 10px 30px rgba(0, 0, 0, 0.03);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          animation: scaleIn 0.5s ease-out backwards;
          border: 1px solid rgba(226, 232, 240, 0.8);
        }
        
        .stat-card:nth-child(1) { animation-delay: 0.1s; }
        .stat-card:nth-child(2) { animation-delay: 0.2s; }
        .stat-card:nth-child(3) { animation-delay: 0.3s; }
        
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        
        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
        }
        
        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #1D4771, #54B6C3);
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        
        .stat-card:hover::before {
          opacity: 1;
        }
        
        .stat-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.5rem;
        }
        
        .stat-icon-wrapper {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: linear-gradient(135deg, var(--gradient-from), var(--gradient-to));
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
          transition: transform 0.3s ease;
        }
        
        .stat-card:hover .stat-icon-wrapper {
          transform: rotate(5deg) scale(1.05);
        }
        
        .stat-icon-wrapper svg {
          width: 28px;
          height: 28px;
          color: white;
        }
        
        .stat-label {
          color: #64748b;
          font-size: 0.875rem;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.5rem;
        }
        
        .stat-value {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 1.875rem;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.2;
          margin-bottom: 0.75rem;
        }
        
        .stat-change {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.25rem 0.75rem;
          border-radius: 100px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        
        .stat-change.positive {
          background: #d1fae5;
          color: #065f46;
        }
        
        .stat-change.neutral {
          background: #e0e7ff;
          color: #3730a3;
        }
        
        .quick-actions-section {
          margin-bottom: 2.5rem;
          animation: slideUp 0.7s ease-out 0.3s backwards;
        }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .section-title {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 1.125rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 1.25rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .quick-actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
          gap: 1rem;
        }
        
        .quick-action-btn {
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        
        .quick-action-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(29, 71, 113, 0.05), rgba(84, 182, 195, 0.05));
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        
        .quick-action-btn:hover {
          transform: translateY(-2px);
          border-color: #54B6C3;
          box-shadow: 0 8px 24px rgba(29, 71, 113, 0.15);
        }
        
        .quick-action-btn:hover::before {
          opacity: 1;
        }
        
        .quick-action-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.3s ease;
        }
        
        .quick-action-btn:hover .quick-action-icon {
          transform: scale(1.1);
        }
        
        .quick-action-icon.primary {
          background: linear-gradient(135deg, #1D4771, #2a5f8f);
          box-shadow: 0 4px 12px rgba(29, 71, 113, 0.3);
        }
        
        .quick-action-icon.secondary {
          background: linear-gradient(135deg, #54B6C3, #3d8a96);
          box-shadow: 0 4px 12px rgba(84, 182, 195, 0.3);
        }
        
        .quick-action-icon.tertiary {
          background: linear-gradient(135deg, #10b981, #059669);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }
        
        .quick-action-icon.quaternary {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
        }
        
        .quick-action-icon svg {
          width: 24px;
          height: 24px;
          color: white;
        }
        
        .quick-action-label {
          font-weight: 600;
          color: #334155;
          font-size: 0.875rem;
        }
        
        .orders-section {
          margin-bottom: 2.5rem;
          animation: slideUp 0.7s ease-out 0.5s backwards;
        }
        
        .orders-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.25rem;
          flex-wrap: wrap;
          gap: 1rem;
        }
        
        .bulk-actions {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .selected-count {
          padding: 0.5rem 1rem;
          background: rgba(84, 182, 195, 0.15);
          color: #1D4771;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 600;
        }
        
        .bulk-action-select {
          padding: 0.625rem 1rem;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          font-size: 0.875rem;
          font-weight: 500;
          color: #334155;
          background: white;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .bulk-action-select:focus {
          outline: none;
          border-color: #54B6C3;
          box-shadow: 0 0 0 3px rgba(84, 182, 195, 0.1);
        }
        
        .apply-btn {
          padding: 0.625rem 1.5rem;
          background: linear-gradient(135deg, #1D4771, #54B6C3);
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .apply-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(29, 71, 113, 0.4);
        }
        
        .apply-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .orders-table-container {
          background: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 10px 30px rgba(0, 0, 0, 0.03);
          border: 1px solid rgba(226, 232, 240, 0.8);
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
        
        .orders-table tbody tr.selected {
          background: linear-gradient(135deg, rgba(29, 71, 113, 0.08), rgba(84, 182, 195, 0.08));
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
          font-size: 0.8rem;
        }
        
        .order-total {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 700;
          color: #10b981;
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
        
        .order-time {
          color: #64748b;
          font-size: 0.875rem;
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
        
        .activity-section {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 10px 30px rgba(0, 0, 0, 0.03);
          border: 1px solid rgba(226, 232, 240, 0.8);
          animation: slideUp 0.7s ease-out 0.7s backwards;
        }
        
        .activity-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }
        
        .activity-timestamp {
          font-size: 0.75rem;
          color: #94a3b8;
          font-weight: 500;
        }
        
        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        
        .activity-item {
          display: flex;
          gap: 1rem;
          align-items: flex-start;
          padding: 0.75rem;
          border-radius: 12px;
          transition: background 0.2s ease;
        }
        
        .activity-item:hover {
          background: #f8fafc;
        }
        
        .activity-icon-wrapper {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .activity-icon-wrapper.violet {
          background: linear-gradient(135deg, rgba(29, 71, 113, 0.15), rgba(29, 71, 113, 0.1));
        }
        
        .activity-icon-wrapper.emerald {
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
        }
        
        .activity-icon-wrapper.blue {
          background: linear-gradient(135deg, rgba(84, 182, 195, 0.2), rgba(84, 182, 195, 0.15));
        }
        
        .activity-icon-wrapper svg {
          width: 20px;
          height: 20px;
        }
        
        .activity-icon-wrapper.violet svg {
          color: #1D4771;
        }
        
        .activity-icon-wrapper.emerald svg {
          color: #059669;
        }
        
        .activity-icon-wrapper.blue svg {
          color: #54B6C3;
        }
        
        .activity-content {
          flex: 1;
          min-width: 0;
        }
        
        .activity-message {
          color: #334155;
          font-weight: 500;
          margin-bottom: 0.25rem;
        }
        
        .activity-time {
          color: #94a3b8;
          font-size: 0.8rem;
        }
        
        .custom-checkbox {
          width: 18px;
          height: 18px;
          border: 2px solid #cbd5e1;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s ease;
          accent-color: #1D4771;
        }
        
        .custom-checkbox:checked {
          border-color: #1D4771;
        }
        
        @media (max-width: 768px) {
          .dashboard-container {
            padding: 0;
          }
          
          .stats-grid {
            grid-template-columns: 1fr;
          }
          
          .quick-actions-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .orders-table-container {
            overflow-x: auto;
          }
          
          .orders-header {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      {/* Header */}
      <div className="dashboard-header">
        <h1 className="dashboard-title">Dashboard</h1>
        <p className="dashboard-subtitle">Welcome back! Here's what's happening with your laundry service today.</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="stat-card"
              style={{
                '--gradient-from': `var(--tw-gradient-stops, ${stat.gradient.split(' ')[0].replace('from-', '')})`,
                '--gradient-to': `var(--tw-gradient-stops, ${stat.gradient.split(' ')[1].replace('to-', '')})`
              }}
            >
              <div className="stat-card-header">
                <div>
                  <div className="stat-label">{stat.title}</div>
                  <div className="stat-value">
                    {stat.value} {stat.suffix && <span style={{ fontSize: '1.25rem', fontWeight: 600, color: '#64748b' }}>{stat.suffix}</span>}
                  </div>
                  <div className={`stat-change ${stat.changeType}`}>
                    {stat.changeType === 'positive' && <TrendingUp size={12} />}
                    {stat.change}
                  </div>
                </div>
                <div 
                  className="stat-icon-wrapper"
                  style={{
                    '--gradient-from': stat.gradient.split(' ')[0].replace('from-', ''),
                    '--gradient-to': stat.gradient.split(' ')[1].replace('to-', '')
                  }}
                >
                  <Icon />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-section">
        <h2 className="section-title">
          <Sparkles size={20} style={{ color: '#54B6C3' }} />
          Quick Actions
        </h2>
        <div className="quick-actions-grid">
          <button onClick={onOpenNewOrder} className="quick-action-btn">
            <div className="quick-action-icon primary">
              <ShoppingCart />
            </div>
            <span className="quick-action-label">New Order</span>
          </button>

          <button onClick={onOpenPickup} className="quick-action-btn">
            <div className="quick-action-icon secondary">
              <Truck />
            </div>
            <span className="quick-action-label">Schedule Pickup</span>
          </button>

          <button onClick={() => navigate("/orders")} className="quick-action-btn">
            <div className="quick-action-icon tertiary">
              <Package />
            </div>
            <span className="quick-action-label">All Orders</span>
          </button>

          <button onClick={() => navigate("/customer")} className="quick-action-btn">
            <div className="quick-action-icon quaternary">
              <Users />
            </div>
            <span className="quick-action-label">Customers</span>
          </button>

          <button onClick={onOpenTakePayment} className="quick-action-btn">
            <div className="quick-action-icon quaternary" style={{ background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", boxShadow: "0 4px 12px rgba(139, 92, 246, 0.3)" }}>
              <Wallet />
            </div>
            <span className="quick-action-label">Take Payment</span>
          </button>
        </div>
      </div>

      {/* Orders Section */}
      <div className="orders-section">
        <div className="orders-header">
          <h2 className="section-title">
            Today's Orders
            <span style={{ color: '#94a3b8', fontSize: '0.875rem', fontWeight: 400 }}>(Due for Today)</span>
          </h2>
          {selectedOrders.length > 0 && (
            <div className="bulk-actions">
              <span className="selected-count">
                {selectedOrders.length} selected
              </span>
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="bulk-action-select"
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
                className="apply-btn"
              >
                Apply
              </button>
            </div>
          )}
        </div>

        <div className="orders-table-container">
          <table className="orders-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selectedOrders.length === currentOrders.length && currentOrders.length > 0}
                    onChange={handleSelectAll}
                    className="custom-checkbox"
                  />
                </th>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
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
                  className={selectedOrders.includes(order.id) ? "selected" : ""}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selectedOrders.includes(order.id)}
                      onChange={() => handleSelectOrder(order.id)}
                      className="custom-checkbox"
                    />
                  </td>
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
                    <span style={{ color: '#64748b' }}>{order.items}</span>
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
                    <span className="order-time">{order.time}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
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
      </div>

      {/* Recent Activity */}
      <div className="activity-section">
        <div className="activity-header">
          <h2 className="section-title">Recent Activity</h2>
          <span className="activity-timestamp">Last updated: just now</span>
        </div>
        <div className="activity-list">
          {recentActivities.map((activity) => {
            const Icon = activity.icon;
            return (
              <div key={activity.id} className="activity-item">
                <div className={`activity-icon-wrapper ${activity.color}`}>
                  <Icon />
                </div>
                <div className="activity-content">
                  <p className="activity-message">{activity.message}</p>
                  <p className="activity-time">{activity.time}</p>
                </div>
              </div>
            );
          })}
        </div>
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