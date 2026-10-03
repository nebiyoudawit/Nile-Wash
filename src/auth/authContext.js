import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export const useAuth = () => {
  const value = useContext(AuthContext);

  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");

  return value;
};

// Where each role lands after signing in
export const homeFor = (role) =>
  role === "admin" ? "/admin/dashboard" : "/dashboard";
