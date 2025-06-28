import { createContext } from "react";
import type { IUser } from "@/services/auth.service";

export interface AuthContextType {
  user: IUser | null;
  token: string | null;
  login: (token: string, user: IUser) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  updateUserData: (updatedUserData: Partial<IUser>) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);
