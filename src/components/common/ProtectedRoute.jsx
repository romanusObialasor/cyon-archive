import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

export default function ProtectedRoute({ children, allowedRole }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const fallback =
      user.role === "SUPERADMIN" ? "/superadmin" : "/station-admin";
    return <Navigate to={fallback} replace />;
  }

  return children;
}
