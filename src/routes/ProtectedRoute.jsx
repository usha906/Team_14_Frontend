import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Wrap any route element that requires a signed-in user.
 * Pass `allow={["ADMIN"]}` (etc) to also enforce role.
 */
export default function ProtectedRoute({ children, allow }) {
  const { isAuthenticated, hasRole } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allow && !allow.some((role) => hasRole(role))) {
    return <Navigate to="/" replace />;
  }

  return children;
}
