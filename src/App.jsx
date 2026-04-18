import { createBrowserRouter, RouterProvider } from "react-router";
import './App.css'

import { Login } from "./Pages/Login";
import { LayoutWrapper } from "./components/LayoutWrapper";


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
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;