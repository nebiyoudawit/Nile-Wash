import { createBrowserRouter, RouterProvider } from "react-router";
import './App.css'

import { Login } from "./pages/Login";
import { LayoutWrapper } from "./components/LayoutWrapper";
import { AdminLayout } from "./components/AdminLayout";
import { AdminDashboard } from "./pages/Admin/Dashboard";
import { AllOrders } from "./pages/Admin/AllOrders";
import { CashManagement } from "./pages/Admin/CashManagement";
import { Pricing } from "./pages/Admin/Pricing";
import { FinancialReports } from "./pages/Admin/FinancialReports";


const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
  },
    {
    path: "/dashboard",
    element: <LayoutWrapper page="dashboard" />,
  },
  {
    path: "/orders",
    element: <LayoutWrapper page="orders" />,
  },
  {
    path: "/customer",
    element: <LayoutWrapper page="customer" />,
  },
  {
    path: "/drawer",
    element: <LayoutWrapper page="drawer" />,
  },
    // Admin Routes
  {
    path: "/admin/dashboard",
    element: (
      <AdminLayout>
        <AdminDashboard />
      </AdminLayout>
    ),
  },
  {
    path: "/admin/orders",
    element: (
      <AdminLayout>
        <AllOrders />
      </AdminLayout>
    ),
  },
 {
    path: "/admin/cash",
    element: (
      <AdminLayout>
        <CashManagement />
      </AdminLayout>
    ),
  },
    {
    path: "/admin/pricing",
    element: (
      <AdminLayout>
        <Pricing />
      </AdminLayout>
    ),
  },
  {
    path: "/admin/reports",
    element: (
      <AdminLayout>
        <FinancialReports />
      </AdminLayout>
    ),
  },
]);
function App() {
  return <RouterProvider router={router} />;
}

export default App;