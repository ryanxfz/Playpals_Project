import { useContext } from "react";
import { AuthContext } from "@/common/auth/authContext";
import type { AuthContextType } from "@/common/auth/authContext";

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
