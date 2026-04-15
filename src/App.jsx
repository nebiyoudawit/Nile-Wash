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
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;