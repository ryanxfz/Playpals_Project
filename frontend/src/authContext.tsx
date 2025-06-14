import { createContext, useContext, useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/services/auth.service";

interface User {
  _id?: string;
  email: string;
  name: string;
  bio?: string;
  interests?: string[];
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Use TanStack Query to get current user
  const { data: user, isLoading } = useQuery({
    queryKey: ["user", "current"],
    queryFn: () => authApi.getCurrentUser(token!),
    enabled: !!token,
    staleTime: 5 * 60 * 1000,
    retry: 1
  });

  // Within your AuthProvider component
  useEffect(() => {
  if (user) {
    // Cache user data for hot reloads
    localStorage.setItem('cachedUser', JSON.stringify(user));
  } else if (user === null && !isLoading) {
    // Clear cache when logged out
    localStorage.removeItem('cachedUser');
  }
  }, [user, isLoading]);

  // Load token from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  const login = (newToken: string, userInfo: User) => {
    setToken(newToken);
    localStorage.setItem("token", newToken);

    queryClient.setQueryData(["user", "current"], userInfo);
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem("token");
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        token,
        login,
        logout,
        isAuthenticated: !!token && !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  try {
    const context = useContext(AuthContext);
    if (!context) {
      throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
  } catch (error) {
    // Check if we have cached user data in localStorage
    const cachedUser = localStorage.getItem('cachedUser');
    const user = cachedUser ? JSON.parse(cachedUser) : null;
    
    // Return cached state if available
    return {
      user: user,
      isLoading: false,
      isAuthenticated: !!user,
      login: () => Promise.resolve(),
      logout: () => {},
      signup: () => Promise.resolve(),
      updateUser: () => Promise.resolve()
    };
  }
}
