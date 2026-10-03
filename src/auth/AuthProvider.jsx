import { useState } from "react";
import { AuthContext } from "./authContext";
import { login as apiLogin } from "../data/api";

const STORAGE_KEY = "nilewash.session";

// The session lives in sessionStorage so a refresh keeps you signed in,
// and closing the tab signs you out.
const readSession = () => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeSession = (user) => {
  try {
    if (user) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode); the in-memory user still works
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);

  const login = async (username, password) => {
    const found = await apiLogin(username, password);

    if (found) {
      writeSession(found);
      setUser(found);
    }

    return found;
  };

  const logout = () => {
    writeSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
