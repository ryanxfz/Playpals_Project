import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/services/auth.service";
import type { IUser } from "@/services/auth.service";
import { AuthError } from "@/services/auth.service";
import { useCallback } from "react";
import { userService } from "@/services/user.service";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<IUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  const updateUserData = (updatedUserData: Partial<IUser>) => {
    setUser((current) => {
      if (!current) return null;
      return {
        ...current,
        ...updatedUserData,
      } as IUser;
    });
  };

  const handleAuthError = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("cachedUser");
    localStorage.removeItem("tokenExpiration");
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const cachedUser = localStorage.getItem("cachedUser");
    const tokenExpiration = localStorage.getItem("tokenExpiration");

    if (tokenExpiration && Date.now() > parseInt(tokenExpiration)) {
      handleAuthError();
      setIsLoading(false);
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
          handleAuthError();
          setIsLoading(false);
          return;
        }
      }

      authApi
        .getCurrentUser(storedToken)
        .then((userData) => {
          setUser(userData);
          localStorage.setItem("cachedUser", JSON.stringify(userData));
        })
        .catch((error) => {
          console.error("Token validation error:", error);
          if (error instanceof AuthError) {
            console.log("AuthError detected, logging out user");
            handleAuthError();
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, [handleAuthError]);

  const login = useCallback(
    (newToken: string, basicUserInfo: IUser) => {
      setToken(newToken);
      setUser(basicUserInfo);

      const expirationTime = Date.now() + 24 * 60 * 60 * 1000; // in 24 hours token will be expired

      localStorage.setItem("token", newToken);
      localStorage.setItem("cachedUser", JSON.stringify(basicUserInfo));
      localStorage.setItem("tokenExpiration", expirationTime.toString());

      // Handle the additional user data fetching separately
      if (basicUserInfo._id) {
        userService
          .getUserById(basicUserInfo._id)
          .then((completeUserData) => {
            setUser(completeUserData as unknown as IUser);
            localStorage.setItem(
              "cachedUser",
              JSON.stringify(completeUserData)
            );
            queryClient.setQueryData(["user", "current"], completeUserData);
          })
          .catch((error) => {
            console.error("Failed to fetch complete user data:", error);
          })
          .finally(() => {
            setIsLoading(false);
          });
      } else {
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
        updateUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
