import { createBrowserRouter, RouterProvider } from "react-router";
import './App.css'

import { Login } from "./Pages/Login";


const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
  }
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;