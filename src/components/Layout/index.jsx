import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Truck,
  Users,
  Wallet,
  LogOut,
  Menu,
  X,
  ChevronDown,
  User,
  Search,
  Bell,
  Settings,
} from "lucide-react";
import logo from "../../assets/Logo.png";
import { NewOrderModal } from "../NewOrderModal";
import { PickupModal } from "../PickupModal";
import { TakePaymentModal } from "../TakePaymentModal";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard", type: "link" },
  { icon: ShoppingCart, label: "New Order", path: "/new-order", type: "modal" },
  { icon: Package, label: "Orders", path: "/orders", type: "link" },
  { icon: Truck, label: "Pickup", path: "/pickup", type: "modal" },
  { icon: Users, label: "Customer", path: "/customer", type: "link" },
  { icon: Wallet, label: "Drawer", path: "/drawer", type: "link" },
];

export function Layout({ children, orders, onStatusChange }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    if (confirm("Are you sure you want to logout?")) {
      window.location.href = "/";
    }
  };

  const handleMenuClick = (item) => {
    if (item.type === "modal") {
      // Modals are handled by LayoutWrapper
      // Do nothing here, just close sidebar
    }
    setSidebarOpen(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }
        
        .layout-container {
          min-height: 100vh;
          background: #f8fafc;
        }
        
        /* Sidebar Styles */
        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          height: 100vh;
          width: 280px;
          background: linear-gradient(180deg, #1D4771 0%, #0f3355 100%);
          border-right: 1px solid rgba(84, 182, 195, 0.2);
          z-index: 40;
          display: flex;
          flex-direction: column;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .sidebar-mobile {
          transform: translateX(-100%);
        }
        
        .sidebar-mobile.open {
          transform: translateX(0);
        }
        
        .sidebar-logo-section {
          padding: 2rem 1.5rem;
          border-bottom: 1px solid rgba(84, 182, 195, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, rgba(29, 71, 113, 0.5), rgba(84, 182, 195, 0.1));
        }
        
        .sidebar-logo {
          height: 56px;
          transition: transform 0.3s ease;
        }
        
        .sidebar-logo:hover {
          transform: scale(1.05);
        }
        
        .sidebar-nav {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem 1rem;
        }
        
        .sidebar-nav::-webkit-scrollbar {
          width: 6px;
        }
        
        .sidebar-nav::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        
        .sidebar-nav::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 10px;
        }
        
        .sidebar-nav::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
        
        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          padding: 0.875rem 1rem;
          margin-bottom: 0.375rem;
          border-radius: 12px;
          color: rgba(255, 255, 255, 0.7);
          font-weight: 500;
          font-size: 0.9375rem;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          border: none;
          background: transparent;
          width: 100%;
          text-decoration: none;
          position: relative;
          overflow: hidden;
        }
        
        .nav-item::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: linear-gradient(180deg, #54B6C3, #3d8a96);
          opacity: 0;
          transition: opacity 0.2s ease;
        }
        
        .nav-item:hover {
          background: rgba(84, 182, 195, 0.15);
          color: rgba(255, 255, 255, 0.95);
          transform: translateX(2px);
        }
        
        .nav-item.active {
          background: linear-gradient(135deg, rgba(84, 182, 195, 0.25), rgba(29, 71, 113, 0.3));
          color: white;
          box-shadow: 0 4px 12px rgba(84, 182, 195, 0.3);
        }
        
        .nav-item.active::before {
          opacity: 1;
        }
        
        .nav-item svg {
          width: 20px;
          height: 20px;
          flex-shrink: 0;
        }
        
        .sidebar-footer {
          padding: 1.5rem 1rem;
          border-top: 1px solid rgba(84, 182, 195, 0.2);
        }
        
        .logout-btn {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          padding: 0.875rem 1rem;
          border-radius: 12px;
          color: #fca5a5;
          font-weight: 500;
          font-size: 0.9375rem;
          transition: all 0.2s ease;
          cursor: pointer;
          border: none;
          background: transparent;
          width: 100%;
        }
        
        .logout-btn:hover {
          background: rgba(248, 113, 113, 0.15);
          color: #f87171;
        }
        
        .logout-btn svg {
          width: 20px;
          height: 20px;
        }
        
        /* Header Styles */
        .main-header {
          position: sticky;
          top: 0;
          height: 80px;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          padding: 0 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          z-index: 30;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
        }
        
        .header-left {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        
        .mobile-menu-btn {
          display: none;
          padding: 0.5rem;
          border: none;
          background: transparent;
          color: #475569;
          cursor: pointer;
          border-radius: 8px;
          transition: all 0.2s ease;
        }
        
        .mobile-menu-btn:hover {
          background: #f1f5f9;
        }
        
        .mobile-menu-btn svg {
          width: 24px;
          height: 24px;
        }
        
        .search-container {
          position: relative;
        }
        
        .search-input {
          padding: 0.75rem 1rem 0.75rem 2.75rem;
          width: 320px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 0.9375rem;
          background: #f8fafc;
          color: #1e293b;
          transition: all 0.2s ease;
        }
        
        .search-input:focus {
          outline: none;
          border-color: #54B6C3;
          background: white;
          box-shadow: 0 0 0 3px rgba(84, 182, 195, 0.1);
        }
        
        .search-input::placeholder {
          color: #94a3b8;
        }
        
        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          width: 18px;
          height: 18px;
          color: #94a3b8;
          pointer-events: none;
        }
        
        .header-right {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        
        .notification-btn {
          position: relative;
          padding: 0.625rem;
          border: none;
          background: transparent;
          color: #64748b;
          cursor: pointer;
          border-radius: 10px;
          transition: all 0.2s ease;
        }
        
        .notification-btn:hover {
          background: #f1f5f9;
          color: #334155;
        }
        
        .notification-btn svg {
          width: 22px;
          height: 22px;
        }
        
        .notification-badge {
          position: absolute;
          top: 6px;
          right: 6px;
          width: 8px;
          height: 8px;
          background: linear-gradient(135deg, #54B6C3, #1D4771);
          border-radius: 50%;
          border: 2px solid white;
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        
        .user-menu-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem 0.75rem;
          border: none;
          background: transparent;
          cursor: pointer;
          border-radius: 12px;
          transition: all 0.2s ease;
        }
        
        .user-menu-btn:hover {
          background: #f1f5f9;
        }
        
        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          background: linear-gradient(135deg, #1D4771, #54B6C3);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 0.875rem;
          font-family: 'Plus Jakarta Sans', sans-serif;
          box-shadow: 0 4px 12px rgba(29, 71, 113, 0.3);
        }
        
        .user-info {
          text-align: left;
        }
        
        .user-name {
          font-weight: 600;
          font-size: 0.9375rem;
          color: #1e293b;
          font-family: 'Plus Jakarta Sans', sans-serif;
          line-height: 1.2;
        }
        
        .user-role {
          font-size: 0.8125rem;
          color: #64748b;
          line-height: 1.2;
        }
        
        .user-menu-btn svg {
          width: 16px;
          height: 16px;
          color: #94a3b8;
        }
        
        .dropdown-overlay {
          position: fixed;
          inset: 0;
          z-index: 40;
        }
        
        .user-dropdown {
          position: absolute;
          right: 0;
          top: calc(100% + 0.5rem);
          width: 240px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12), 0 0 1px rgba(0, 0, 0, 0.1);
          border: 1px solid #e2e8f0;
          padding: 0.5rem;
          z-index: 50;
          animation: dropdownSlide 0.2s ease-out;
        }
        
        @keyframes dropdownSlide {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .dropdown-header {
          padding: 0.875rem 1rem;
          border-bottom: 1px solid #f1f5f9;
          margin-bottom: 0.5rem;
        }
        
        .dropdown-header p {
          font-weight: 600;
          font-size: 0.875rem;
          color: #1e293b;
        }
        
        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          border: none;
          background: transparent;
          width: 100%;
          text-align: left;
          font-size: 0.9375rem;
          color: #334155;
          cursor: pointer;
          border-radius: 10px;
          transition: all 0.15s ease;
          font-weight: 500;
        }
        
        .dropdown-item:hover {
          background: #f8fafc;
        }
        
        .dropdown-item svg {
          width: 18px;
          height: 18px;
        }
        
        .dropdown-divider {
          height: 1px;
          background: #f1f5f9;
          margin: 0.5rem 0;
        }
        
        .dropdown-item.logout {
          color: #ef4444;
        }
        
        .dropdown-item.logout:hover {
          background: #fef2f2;
        }
        
        /* Main Content */
        .main-content {
          margin-left: 280px;
          min-height: 100vh;
          transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .page-content {
          padding: 2rem;
        }
        
        /* Mobile Overlay */
        .mobile-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          z-index: 39;
          animation: fadeIn 0.2s ease-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        /* Responsive */
        @media (max-width: 1024px) {
          .main-content {
            margin-left: 0;
          }
          
          .sidebar {
            transform: translateX(-100%);
          }
          
          .sidebar.open {
            transform: translateX(0);
          }
          
          .mobile-menu-btn {
            display: block;
          }
          
          .search-container {
            display: none;
          }
          
          .main-header {
            padding: 0 1rem;
          }
          
          .page-content {
            padding: 1rem;
          }
        }
        
        @media (max-width: 768px) {
          .user-info {
            display: none;
          }
          
          .header-right {
            gap: 0.5rem;
          }
        }
      `}</style>

      <div className="layout-container">
        {/* Sidebar - Desktop & Mobile */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-logo-section">
            <img src={logo} alt="Nile Wash" className="sidebar-logo" />
          </div>

          <nav className="sidebar-nav">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              
              if (item.type === "modal") {
                return (
                  <button
                    key={item.path}
                    onClick={() => handleMenuClick(item)}
                    className={`nav-item ${active ? 'active' : ''}`}
                  >
                    <Icon />
                    <span>{item.label}</span>
                  </button>
                );
              }

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`nav-item ${active ? 'active' : ''}`}
                >
                  <Icon />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <button onClick={handleLogout} className="logout-btn">
              <LogOut />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div className="mobile-overlay" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main Content */}
        <div className="main-content">
          {/* Header */}
          <header className="main-header">
            <div className="header-left">
              <button
                onClick={() => setSidebarOpen(true)}
                className="mobile-menu-btn"
              >
                <Menu />
              </button>

              <div className="search-container">
                <Search className="search-icon" />
                <input
                  type="text"
                  placeholder="Search orders, customers..."
                  className="search-input"
                />
              </div>
            </div>

            <div className="header-right">
              <button className="notification-btn">
                <Bell />
                <span className="notification-badge"></span>
              </button>

              <div style={{ position: 'relative' }}>
                <button 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="user-menu-btn"
                >
                  <div className="user-avatar">N</div>
                  <div className="user-info">
                    <p className="user-name">Nebiyou</p>
                    <p className="user-role">Employee</p>
                  </div>
                  <ChevronDown />
                </button>
                
                {dropdownOpen && (
                  <>
                    <div 
                      className="dropdown-overlay"
                      onClick={() => setDropdownOpen(false)}
                    />
                    <div className="user-dropdown">
                      <div className="dropdown-header">
                        <p>My Account</p>
                      </div>
                      <button className="dropdown-item">
                        <User />
                        <span>Profile</span>
                      </button>
                      <button className="dropdown-item">
                        <Settings />
                        <span>Settings</span>
                      </button>
                      <div className="dropdown-divider"></div>
                      <button 
                        onClick={handleLogout}
                        className="dropdown-item logout"
                      >
                        <LogOut />
                        <span>Logout</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="page-content">{children}</main>
        </div>
      </div>
    </>
  );
}