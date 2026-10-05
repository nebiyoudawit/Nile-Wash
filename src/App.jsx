import { createBrowserRouter, RouterProvider } from "react-router";
import './App.css'

import { Login } from "./pages/Login";
import { LayoutWrapper } from "./components/LayoutWrapper";
import { AdminLayout } from "./components/AdminLayout";
import { AdminDashboard } from "./pages/Admin/Dashboard";
import { AllOrders } from "./pages/Admin/AllOrders";
import { AdminOrderDetails } from "./pages/Admin/OrderDetails";
import { CashManagement } from "./pages/Admin/CashManagement";
import { Pricing } from "./pages/Admin/Pricing";
import { FinancialReports } from "./pages/Admin/FinancialReports";
import { AuthProvider } from "./auth/AuthProvider";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { AppDataProvider } from "./data/AppDataProvider";

// Employee pages are open to both roles (admins can "Switch to Employee")
const employeePage = (page) => (
  <ProtectedRoute roles={["employee", "admin"]}>
    <LayoutWrapper page={page} />
  </ProtectedRoute>
);

const adminPage = (content) => (
  <ProtectedRoute roles={["admin"]}>
    <AdminLayout>{content}</AdminLayout>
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
