import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router";
import {
  LayoutDashboard,
  Package,
  DollarSign,
  Tag,
  FileText,
  Users,
  LogOut,
  KeyRound,
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import logoImg from "../../assets/Logo.png";
import { useAuth } from "../../auth/authContext";
import { ConfirmDialog } from "../ConfirmDialog";
import { ChangePasswordModal } from "../ChangePasswordModal";
import { LanguageSwitch } from "../LanguageSwitch";
import "./index.css";
import { t } from "../../i18n";

export function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const userName = user?.name || "User";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const navItems = [
    { path: "/admin/dashboard", label: t("Dashboard"), icon: LayoutDashboard },
    { path: "/admin/orders", label: t("All Orders"), icon: Package },
    { path: "/admin/cash", label: t("Cash Management"), icon: DollarSign },
    { path: "/admin/pricing", label: t("Price Management"), icon: Tag },
    { path: "/admin/reports", label: t("Financial Reports"), icon: FileText },
  ];

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  // Logout asks first, in our own confirmation popup
  const handleLogout = () => {
    setUserMenuOpen(false);
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate("/");
  };

  return (
    <>
      <div className="admin-container">
        {/* Sidebar - Desktop & Mobile */}
        <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="sidebar-logo-section">
            <img src={logoImg} alt="Nile Wash" className="sidebar-logo" />
          </div>

          <nav className="sidebar-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() =>
                    window.innerWidth <= 1024 && setSidebarOpen(false)
                  }
                  className={`nav-item ${active ? "active" : ""}`}
                >
                  <Icon />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <button
              onClick={() => navigate("/dashboard")}
              className="switch-btn"
            >
              <Users size={18} />
              {t("Switch to Employee")}
            </button>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            className="mobile-overlay"
            onClick={() => setSidebarOpen(false)}
          />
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
                <Menu size={20} />
              </button>

              <div className="search-container">
                <Search className="search-icon" />
                <input
                  type="text"
                  placeholder={t("Search orders, customers...")}
                  className="search-input"
                />
              </div>
            </div>

            <div className="header-right">
              <LanguageSwitch />

              <button className="notification-btn">
                <Bell size={20} />
                <span className="notification-badge"></span>
              </button>

              <div className="admin-layout-header-div">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="user-menu-btn"
                >
                  <div className="user-avatar">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="user-info">
                    <p className="user-name">{userName}</p>
                    <p className="user-role">{t("Administrator")}</p>
                  </div>
                  <ChevronDown size={16} />
                </button>

                {userMenuOpen && (
                  <>
                    <div
                      className="dropdown-overlay"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div className="user-dropdown">
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          setShowChangePassword(true);
                        }}
                        className="dropdown-item"
                      >
                        <KeyRound size={16} />
                        <span>{t("Change password")}</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="dropdown-item logout"
                      >
                        <LogOut size={16} />
                        <span>{t("Logout")}</span>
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
      <ConfirmDialog
        open={showLogoutConfirm}
        title={t("Log out?")}
        message={t("You will need to sign in again to use Nile Wash.")}
        confirmLabel={t("Log out")}
        cancelLabel={t("Stay")}
        icon={<LogOut size={26} />}
        danger
        onConfirm={confirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
      <ChangePasswordModal
        open={showChangePassword}
        onClose={() => setShowChangePassword(false)}
      />
    </>
  );
}
