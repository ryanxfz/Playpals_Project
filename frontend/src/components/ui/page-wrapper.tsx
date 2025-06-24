// components/ProtectedPageWrapper.tsx
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "react-router-dom";

export default function ProtectedPageWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = useAuth();
  const location = useLocation();

  const isLandingPage = location.pathname === "/";

  if (!auth.isAuthenticated && !isLandingPage) {
    return null; // Or a fullscreen <div className="h-screen bg-white" />
  }

  return <>{children}</>;
}