import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import './App.css'

import { Login } from "./pages/Login";
import { LayoutWrapper } from "./components/LayoutWrapper";
import { AdminLayout } from "./components/AdminLayout";
import { AuthProvider } from "./auth/AuthProvider";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { AppDataProvider } from "./data/AppDataProvider";

// The owner's screens (and the charts they draw) are downloaded only when
// one is opened, so the front desk's pages load faster
const adminScreen = (load, name) =>
  lazy(() => load().then((module) => ({ default: module[name] })));

const AdminDashboard = adminScreen(() => import("./pages/Admin/Dashboard"), "AdminDashboard");
const AllOrders = adminScreen(() => import("./pages/Admin/AllOrders"), "AllOrders");
const AdminOrderDetails = adminScreen(() => import("./pages/Admin/OrderDetails"), "AdminOrderDetails");
const CashManagement = adminScreen(() => import("./pages/Admin/CashManagement"), "CashManagement");
const Pricing = adminScreen(() => import("./pages/Admin/Pricing"), "Pricing");
const FinancialReports = adminScreen(() => import("./pages/Admin/FinancialReports"), "FinancialReports");

// Employee pages are open to both roles (admins can "Switch to Employee")
const employeePage = (page) => (
  <ProtectedRoute roles={["employee", "admin"]}>
    <LayoutWrapper page={page} />
  </ProtectedRoute>
);

const adminPage = (content) => (
  <ProtectedRoute roles={["admin"]}>
    <AdminLayout>
      <Suspense fallback={null}>{content}</Suspense>
    </AdminLayout>
  </ProtectedRoute>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
  },
  {
    path: "/dashboard",
    element: employeePage("dashboard"),
  },
  {
    path: "/orders",
    element: employeePage("orders"),
  },
  {
    path: "/customer",
    element: employeePage("customer"),
  },
  {
    path: "/drawer",
    element: employeePage("drawer"),
  },
  // Admin Routes
  {
    path: "/admin/dashboard",
    element: adminPage(<AdminDashboard />),
  },
  {
    path: "/admin/orders",
    element: adminPage(<AllOrders />),
  },
  {
    path: "/admin/orders/:id",
    element: adminPage(<AdminOrderDetails />),
  },
  {
    path: "/admin/cash",
    element: adminPage(<CashManagement />),
  },
  {
    path: "/admin/pricing",
    element: adminPage(<Pricing />),
  },
  {
    path: "/admin/reports",
    element: adminPage(<FinancialReports />),
  },
]);

function App() {
  return (
    <AuthProvider>
      <AppDataProvider>
        <RouterProvider router={router} />
      </AppDataProvider>
    </AuthProvider>
  );
}

export default App;
