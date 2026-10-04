import { Navigate } from "react-router";
import { homeFor, useAuth } from "./authContext";

// Sends signed-out visitors to the login page, and signed-in users who
// lack the role for this page back to their own home.
export function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();

  // Wait for the saved session to be checked before deciding where to send them
  if (loading) return null;

  if (!user) return <Navigate to="/" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeFor(user.role)} replace />;
  }

  return children;
}
