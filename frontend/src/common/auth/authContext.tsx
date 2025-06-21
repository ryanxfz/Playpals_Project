import { createContext, useContext, useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/services/auth.service";
import type { IUser } from "@/services/auth.service";
import { useCallback } from "react";
import { userService } from "@/services/user.service";

interface AuthContextType {
  user: IUser | null;
  token: string | null;
  login: (token: string, user: IUser) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  updateUserData: (updatedUserData: any) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<IUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  const updateUserData = (updatedUserData : any) => {
    setUser(current => ({
      ...current,
      ...updatedUserData
    }));
  };

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const cachedUser = localStorage.getItem("cachedUser");
    const tokenExpiration = localStorage.getItem("tokenExpiration");

    if (tokenExpiration && Date.now() > parseInt(tokenExpiration)) {
      logout();
      return;
    }

    if (storedToken) {
      setToken(storedToken);
      if (cachedUser) {
        try {
          setUser(JSON.parse(cachedUser));
          console.log("User from cached storage: ", cachedUser);
        } catch (error) {
          console.error("Error parsing cached user:", error);
          localStorage.removeItem("cachedUser");
        }
        setIsLoading(false);
      } else {
        // fetch user from API
        authApi
          .getCurrentUser(storedToken)
          .then((fetchedUser) => {
            setUser(fetchedUser);
            console.log("User fetched from api: ", fetchedUser);
            localStorage.setItem("cachedUser", JSON.stringify(fetchedUser));
          })
          .catch((error) => {
            console.error("Error fetching user: ", error);
            logout();
          })
          .finally(() => setIsLoading(false));
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(
    async (newToken: string, basicUserInfo: IUser) => {
      try {
        setToken(newToken);
        setUser(basicUserInfo);

        const expirationTime = Date.now() + 24 * 60 * 60 * 1000; // in 24 hours token will be expired

        localStorage.setItem("token", newToken);
        localStorage.setItem("cachedUser", JSON.stringify(basicUserInfo));
        localStorage.setItem("tokenExpiration", expirationTime.toString());

        if (basicUserInfo._id) {
          try {
            const completeUserData = await userService.getUserById(
              basicUserInfo._id
            );
            setUser(completeUserData as unknown as IUser);
            localStorage.setItem(
              "cachedUser",
              JSON.stringify(completeUserData)
            );
            queryClient.setQueryData(["user", "current"], completeUserData);
          } catch (error) {
            console.error("Failed to fetch complete user data:", error);
            // Optionally, you can handle the error by showing a notification or logging it
          }
        }
      } catch (error) {
        console.error("Failed to fetch complete user data after login:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [queryClient]
  );

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("cachedUser");
    localStorage.removeItem("tokenExpiration");
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: !!token && !!user,
        isLoading,
        updateUserData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
