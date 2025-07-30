import { renderHook } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { AuthContext, type AuthContextType } from "@/services/authContext";

// Test for the useAuth

// Mock auth context value
const mockAuthContext: AuthContextType = {
  user: {
    _id: "user1",
    name: "Test User",
    email: "test@test.com",
    bio: "Test bio",
    interests: ["football", "tennis"],
  },
  token: "mock-token",
  login: vi.fn(),
  logout: vi.fn(),
  isAuthenticated: true,
  isLoading: false,
  updateUserData: vi.fn(),
};

const AuthWrapper: React.FC<{
  children: React.ReactNode;
  value?: AuthContextType | undefined;
}> = ({ children, value = mockAuthContext }) => (
  <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
);

describe("useAuth", () => {
  it("should return auth context when used within AuthProvider", () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthWrapper>{children}</AuthWrapper>,
    });

    expect(result.current).toEqual(mockAuthContext);
    expect(result.current.user).toBeDefined();
    expect(result.current.login).toBeDefined();
    expect(result.current.logout).toBeDefined();
  });

  it("should throw error when used outside AuthProvider", () => {
    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => {
      renderHook(() => useAuth());
    }).toThrow("useAuth must be used within an AuthProvider");

    consoleSpy.mockRestore();
  });

  it("should throw error when context is null", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => {
      renderHook(() => useAuth(), {
        wrapper: ({ children }) => (
          <AuthContext.Provider value={undefined}>
            {children}
          </AuthContext.Provider>
        ),
      });
    }).toThrow("useAuth must be used within an AuthProvider");

    consoleSpy.mockRestore();
  });

  it("should handle loading state", () => {
    const loadingContext = {
      ...mockAuthContext,
      isLoading: true,
    };

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => (
        <AuthWrapper value={loadingContext}>{children}</AuthWrapper>
      ),
    });

    expect(result.current.isLoading).toBe(true);
  });

  it("should handle unauthenticated state", () => {
    const unauthenticatedContext = {
      ...mockAuthContext,
      user: null,
      token: null,
      isAuthenticated: false,
    };

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => (
        <AuthWrapper value={unauthenticatedContext}>{children}</AuthWrapper>
      ),
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBe(null);
  });
});
