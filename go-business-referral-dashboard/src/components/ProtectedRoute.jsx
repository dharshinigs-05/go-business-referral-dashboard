import { Navigate } from "react-router-dom";
import { getToken } from "../api/client";

/**
 * Guards a route behind the presence of the jwt_token cookie.
 * If the cookie is missing, redirects the user to /login.
 */
export default function ProtectedRoute({ children }) {
  const token = getToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
