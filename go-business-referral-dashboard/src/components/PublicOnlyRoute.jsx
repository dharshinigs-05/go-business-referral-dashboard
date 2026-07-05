import { Navigate } from "react-router-dom";
import { getToken } from "../api/client";

/**
 * Guards /login: if the user already has a valid session cookie,
 * send them straight to the dashboard instead of showing the form again.
 */
export default function PublicOnlyRoute({ children }) {
  const token = getToken();

  if (token) {
    return <Navigate to="/" replace />;
  }

  return children;
}
