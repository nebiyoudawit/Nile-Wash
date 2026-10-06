import { useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import { login as apiLogin, getMe, SESSION_EXPIRED } from "../data/api";

const STORAGE_KEY = "nilewash.session";

// The session ({ token, user }) lives in sessionStorage so a refresh keeps
// you signed in, and closing the tab signs you out.
const readSession = () => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeSession = (session) => {
  try {
    if (session) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode); the in-memory user still works
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readSession()?.token || null);
  const [user, setUser] = useState(null);

  // True while a saved token is being checked with the server
  const [loading, setLoading] = useState(() => Boolean(readSession()?.token));

  // On first load, ask the server whether the saved token is still good
  useEffect(() => {
    const saved = readSession()?.token;

    if (!saved) {
      writeSession(null);
      return;
    }

    let ignore = false;

    getMe(saved)
      .then(({ user: current }) => {
        if (ignore) return;
        writeSession({ token: saved, user: current });
        setUser(current);
      })
      .catch(() => {
        if (ignore) return;
        writeSession(null);
        setToken(null);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Any request answered with "please log in" ends the session here, and
  // ProtectedRoute then shows the login page
  useEffect(() => {
    const handleExpired = () => {
      writeSession(null);
      setToken(null);
      setUser(null);
    };

    window.addEventListener(SESSION_EXPIRED, handleExpired);

    return () => window.removeEventListener(SESSION_EXPIRED, handleExpired);
  }, []);

  // Resolves to the signed-in user; throws with the server's message otherwise
  const login = async (username, password) => {
    const session = await apiLogin(username, password);

    writeSession(session);
    setToken(session.token);
    setUser(session.user);

    return session.user;
  };

  const logout = () => {
    writeSession(null);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
