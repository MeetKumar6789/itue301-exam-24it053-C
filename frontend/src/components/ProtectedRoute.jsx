import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Restricts a route to authenticated users and, optionally, one role.
function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token || (requiredRole && role !== requiredRole)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
