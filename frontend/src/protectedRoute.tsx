import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return null; // Optional: spinner, skeleton, etc.

if (!isAuthenticated) {
  return <Navigate to="/find-game" state={{ from: location.pathname }} replace />;
}

  return <Outlet />;
}