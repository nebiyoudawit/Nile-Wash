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
  KeyRound,
  ShieldCheck,
  Menu,
  X,
  ChevronDown,
  User,
  Search,
  Bell,
  Settings,
} from "lucide-react";
import logo from "../../assets/Logo.png";
import { useAuth } from "../../auth/authContext";
import { ConfirmDialog } from "../ConfirmDialog";
import { ChangePasswordModal } from "../ChangePasswordModal";
import { LanguageSwitch } from "../LanguageSwitch";
import "./index.css";
import { t } from "../../i18n";

const menuItems = [
  {
    icon: LayoutDashboard,
    label: t("Dashboard"),
    path: "/dashboard",
    type: "link",
  },
  {
    icon: ShoppingCart,
    label: t("New Order"),
    path: "/new-order",
    type: "modal",
    modalName: "newOrder",
  },
  { icon: Package, label: t("Orders"), path: "/orders", type: "link" },
  {
    icon: Truck,
    label: t("Pickup"),
    path: "/pickup",
    type: "modal",
    modalName: "pickup",
  },
  { icon: Users, label: t("Customer"), path: "/customer", type: "link" },
  { icon: Wallet, label: t("Drawer"), path: "/drawer", type: "link" },
];

export function Layout({
  children,
  onOpenNewOrder,
  onOpenPickup,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const userName = user?.name || "User";
  const isAdmin = user?.role === "admin";

  const isActive = (path) => location.pathname === path;

  // Logout asks first, in our own confirmation popup
  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate("/");
  };

  const handleMenuClick = (item) => {
    if (item.type === "modal") {
      switch (item.modalName) {
        case "newOrder":
          if (onOpenNewOrder) onOpenNewOrder();
          break;
        case "pickup":
          if (onOpenPickup) onOpenPickup();
          break;
        default:
          break;
      }
    }
    setSidebarOpen(false);
  };

  return (
    <>
      <div className="min-h-screen bg-slate-50 font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif]">
        {/* Sidebar */}
        <aside
          className={`
            fixed left-0 top-0 h-screen w-[280px] z-40 flex flex-col
            bg-gradient-to-b from-[#1D4771] to-[#0f3355]
            border-r border-[#54b6c3]/20
            transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
            max-lg:transform max-lg:-translate-x-full
            ${sidebarOpen ? "max-lg:translate-x-0" : ""}
          `}
        >
          {/* Logo */}
          <div className="px-6 py-8 border-b border-[#54b6c3]/20 flex items-center justify-center bg-[linear-gradient(135deg,rgba(29,71,113,0.5),rgba(84,182,195,0.1))]">
            <img
              src={logo}
              alt="Nile Wash"
              className="h-14 transition-transform duration-300 hover:scale-105"
            />
          </div>

          {/* Nav */}
          <nav
            className="
              flex-1 overflow-y-auto px-4 py-6
              [&::-webkit-scrollbar]:w-1.5
              [&::-webkit-scrollbar-track]:bg-white/5 [&::-webkit-scrollbar-track]:rounded-[10px]
              [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-[10px]
              [&::-webkit-scrollbar-thumb:hover]:bg-white/30
            "
          >
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              const baseItem = `
                group relative flex items-center gap-3.5 px-4 py-3.5 mb-1.5
                rounded-xl text-[0.9375rem] font-medium
                transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)]
                cursor-pointer border-none bg-transparent w-full no-underline
                overflow-hidden
                before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0
                before:w-[3px] before:bg-gradient-to-b before:from-[#54B6C3] before:to-[#3d8a96]
                before:opacity-0 before:transition-opacity before:duration-200
                hover:bg-[rgba(84,182,195,0.15)] hover:text-white/95 hover:translate-x-[2px]
                ${
                  active
                    ? "bg-[linear-gradient(135deg,rgba(84,182,195,0.25),rgba(29,71,113,0.3))] text-white shadow-[0_4px_12px_rgba(84,182,195,0.3)] before:opacity-100"
                    : "text-white/70"
                }
              `;

              const iconSize = "[&_svg]:w-5 [&_svg]:h-5 [&_svg]:flex-shrink-0";

              if (item.type === "modal") {
                return (
                  <button
                    key={item.path}
                    onClick={() => handleMenuClick(item)}
                    className={`${baseItem} ${iconSize}`}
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
                  className={`${baseItem} ${iconSize}`}
                >
                  <Icon />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="px-4 py-6 border-t border-[#54b6c3]/20">
            {isAdmin && (
              <button
                onClick={() => navigate("/admin/dashboard")}
                className="
                  flex items-center justify-center gap-2.5 w-full mb-3 px-4 py-3.5
                  rounded-xl text-[0.9375rem] font-semibold text-[#54B6C3] cursor-pointer
                  bg-[rgba(84,182,195,0.15)] border-[1.5px] border-[rgba(84,182,195,0.3)]
                  transition-all duration-200 hover:bg-[rgba(84,182,195,0.25)]
                  [&_svg]:w-[18px] [&_svg]:h-[18px]
                "
              >
                <ShieldCheck />
                {t("Switch to Admin")}
              </button>
            )}

            <button
              onClick={handleLogout}
              className="
                flex items-center gap-3.5 px-4 py-3.5 rounded-xl
                text-[#fca5a5] text-[0.9375rem] font-medium
                transition-all duration-200 cursor-pointer border-none bg-transparent w-full
                hover:bg-[rgba(248,113,113,0.15)] hover:text-[#f87171]
                [&_svg]:w-5 [&_svg]:h-5
              "
            >
              <LogOut />
              <span>{t("Logout")}</span>
            </button>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 animate-[layout-fadeIn_0.2s_ease-out] lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <div
          className="
            lg:ml-[280px] min-h-screen
            transition-[margin] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
          "
        >
          {/* Header */}
          <header
            className="
              sticky top-0 h-20 bg-white border-b border-slate-200
              px-8 flex items-center justify-between z-30
              shadow-[0_1px_3px_rgba(0,0,0,0.02)]
              max-lg:px-4
            "
          >
            <div className="flex items-center gap-6">
              <button
                onClick={() => setSidebarOpen(true)}
                className="
                  hidden max-lg:block p-2 border-none bg-transparent
                  text-slate-600 cursor-pointer rounded-lg
                  transition-all duration-200 hover:bg-slate-100
                  [&_svg]:w-6 [&_svg]:h-6
                "
              >
                <Menu />
              </button>

              <div className="relative max-lg:hidden">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder={t("Search orders, customers...")}
                  className="
                    py-3 pl-11 pr-4 w-[320px] border-2 border-slate-200
                    rounded-xl text-[0.9375rem] bg-slate-50 text-slate-900
                    transition-all duration-200
                    placeholder:text-slate-400
                    focus:outline-none focus:border-[#54B6C3] focus:bg-white focus:shadow-[0_0_0_3px_rgba(84,182,195,0.1)]
                  "
                />
              </div>
            </div>

            <div className="flex items-center gap-3 max-md:gap-2">
              <LanguageSwitch />

              <div className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={dropdownOpen}
                  onClick={() => setDropdownOpen((open) => !open)}
                  className="user-menu-btn flex items-center gap-3 p-2 pr-3 border-none bg-transparent cursor-pointer rounded-xl transition-all duration-200 hover:bg-slate-100"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1D4771] to-[#54B6C3] flex items-center justify-center text-white font-bold text-sm font-['Plus_Jakarta_Sans',sans-serif] shadow-[0_4px_12px_rgba(29,71,113,0.3)]">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left max-md:hidden">
                    <p className="font-semibold text-[0.9375rem] text-slate-900 font-['Plus_Jakarta_Sans',sans-serif] leading-tight">
                      {userName}
                    </p>
                    <p className="text-[0.8125rem] text-slate-500 leading-tight">
                      {user?.role === "admin" ? t("Administrator") : t("Employee")}
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 max-md:hidden transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {dropdownOpen && (
                  <>
                    {/* Click anywhere else to close */}
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setDropdownOpen(false)}
                    />

                    <div
                      role="menu"
                      className="absolute right-0 top-full mt-2 z-50 min-w-[200px] p-1.5 bg-white rounded-xl border border-slate-200 shadow-[0_10px_30px_rgba(15,23,42,0.12)]"
                    >
                      {isAdmin && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setDropdownOpen(false);
                            navigate("/admin/dashboard");
                          }}
                          className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg border-none bg-transparent text-left text-sm font-medium text-slate-700 cursor-pointer transition-colors hover:bg-slate-100"
                        >
                          <ShieldCheck size={16} />
                          {t("Switch to Admin")}
                        </button>
                      )}

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setDropdownOpen(false);
                          setShowChangePassword(true);
                        }}
                        className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg border-none bg-transparent text-left text-sm font-medium text-slate-700 cursor-pointer transition-colors hover:bg-slate-100"
                      >
                        <KeyRound size={16} />
                        {t("Change password")}
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setDropdownOpen(false);
                          handleLogout();
                        }}
                        className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg border-none bg-transparent text-left text-sm font-medium text-red-600 cursor-pointer transition-colors hover:bg-red-50"
                      >
                        <LogOut size={16} />
                        {t("Logout")}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="p-8 max-lg:p-4">{children}</main>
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
