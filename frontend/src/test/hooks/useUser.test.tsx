import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { useCurrentUser, useUpdateUser } from "@/hooks/useUser";
import { useAuth } from "@/hooks/useAuth";
import { authApi, AuthError } from "@/services/auth.service";
import { userService } from "@/services/user.service";

// Mock the dependencies
vi.mock("@/hooks/useAuth");
vi.mock("@/services/auth.service");
vi.mock("@/services/user.service");

const mockAuthApi = vi.mocked(authApi);
const mockUserService = vi.mocked(userService);
const mockUseAuth = vi.mocked(useAuth);

const mockUser = {
  _id: "user1",
  name: "Test User",
  email: "test@test.com",
  bio: "Test bio",
  interests: ["football", "tennis"],
};

const mockAuth = {
  user: mockUser,
  token: "mock-token",
  login: vi.fn(),
  logout: vi.fn(),
  isAuthenticated: true,
  isLoading: false,
  updateUserData: vi.fn(),
};

// Test wrapper with React Query
const TestQueryWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe("useUser hooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue(mockAuth);
  });

  describe("useCurrentUser", () => {
    const token = "valid-token";

    it("should fetch current user successfully", async () => {
      mockAuthApi.getCurrentUser.mockResolvedValue(mockUser);

      const { result } = renderHook(() => useCurrentUser(token), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockUser);
      expect(mockAuthApi.getCurrentUser).toHaveBeenCalledWith(token);
    });

    it("should not fetch when token is not provided", () => {
      const { result } = renderHook(() => useCurrentUser(undefined), {
        wrapper: TestQueryWrapper,
      });

      expect(result.current.status).toBe("pending");
      expect(mockAuthApi.getCurrentUser).not.toHaveBeenCalled();
    });

    it("should handle auth error and logout", async () => {
      const authError = new AuthError("Token expired");
      mockAuthApi.getCurrentUser.mockRejectedValue(authError);

      const { result } = renderHook(() => useCurrentUser(token), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(mockAuth.logout).toHaveBeenCalled();
      expect(result.current.error).toEqual(authError);
    });

    it("should handle non-auth errors without logout", async () => {
      const networkError = new Error("Network error");
      mockAuthApi.getCurrentUser.mockRejectedValue(networkError);

      // Create a QueryClient with retry enabled for this specific test
      const testQueryClient = new QueryClient({
        defaultOptions: {
          queries: {
            retry: (failureCount, error) => {
              if (error instanceof AuthError) return false;
              return failureCount < 3;
            },
            retryDelay: 10, // Fast retries for testing
          },
        },
      });

      const TestWrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={testQueryClient}>
          {children}
        </QueryClientProvider>
      );

      const { result } = renderHook(() => useCurrentUser(token), {
        wrapper: TestWrapper,
      });

      await waitFor(
        () => {
          expect(result.current.isError).toBe(true);
        },
        { timeout: 5000 }
      );

      expect(mockAuth.logout).not.toHaveBeenCalled();
      expect(result.current.error).toEqual(networkError);
    });

    it("should not retry on AuthError", async () => {
      const authError = new AuthError("Unauthorized");
      mockAuthApi.getCurrentUser.mockRejectedValue(authError);

      // Create a QueryClient with retry enabled for this specific test
      const testQueryClient = new QueryClient({
        defaultOptions: {
          queries: {
            retry: (failureCount, error) => {
              if (error instanceof AuthError) return false;
              return failureCount < 3;
            },
            retryDelay: 10, // Fast retries for testing
          },
        },
      });

      const TestWrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={testQueryClient}>
          {children}
        </QueryClientProvider>
      );

      const { result } = renderHook(() => useCurrentUser(token), {
        wrapper: TestWrapper,
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      // Should be called only once (no retries for AuthError)
      expect(mockAuthApi.getCurrentUser).toHaveBeenCalledTimes(1);
    });

    it("should retry on non-AuthError", async () => {
      const networkError = new Error("Network error");
      mockAuthApi.getCurrentUser.mockRejectedValue(networkError);

      // Create a QueryClient with retry enabled for this specific test
      const testQueryClient = new QueryClient({
        defaultOptions: {
          queries: {
            retry: (failureCount, error) => {
              if (error instanceof AuthError) return false;
              return failureCount < 3;
            },
            retryDelay: 10, // Fast retries for testing
          },
        },
      });

      const TestWrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={testQueryClient}>
          {children}
        </QueryClientProvider>
      );

      const { result } = renderHook(() => useCurrentUser(token), {
        wrapper: TestWrapper,
      });

      await waitFor(
        () => {
          expect(result.current.isError).toBe(true);
        },
        { timeout: 5000 }
      );

      // Should retry up to 3 times for non-auth errors (1 initial + 3 retries = 4 total)
      expect(mockAuthApi.getCurrentUser).toHaveBeenCalledTimes(4);
    });
  });

  describe("useUpdateUser", () => {
    it("should update user successfully", async () => {
      const updatedUser = { ...mockUser, name: "Updated User" };
      mockUserService.updateUser.mockResolvedValue(updatedUser);

      const { result } = renderHook(() => useUpdateUser(), {
        wrapper: TestQueryWrapper,
      });

      const updateData = { id: "user1", user: { name: "Updated User" } };

      result.current.mutate(updateData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockUserService.updateUser).toHaveBeenCalledWith("user1", {
        name: "Updated User",
      });
      expect(result.current.data).toEqual(updatedUser);
    });

    it("should handle update user error", async () => {
      const error = new Error("Update failed");
      mockUserService.updateUser.mockRejectedValue(error);

      const { result } = renderHook(() => useUpdateUser(), {
        wrapper: TestQueryWrapper,
      });

      const updateData = { id: "user1", user: { name: "Updated User" } };

      result.current.mutate(updateData);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });

    it("should handle partial user updates", async () => {
      const partialUpdate = { bio: "New bio" };
      const updatedUser = { ...mockUser, bio: "New bio" };
      mockUserService.updateUser.mockResolvedValue(updatedUser);

      const { result } = renderHook(() => useUpdateUser(), {
        wrapper: TestQueryWrapper,
      });

      const updateData = { id: "user1", user: partialUpdate };

      result.current.mutate(updateData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockUserService.updateUser).toHaveBeenCalledWith(
        "user1",
        partialUpdate
      );
      expect(result.current.data).toEqual(updatedUser);
    });

    it("should update interests array", async () => {
      const newInterests = ["football", "tennis", "swimming"];
      const updatedUser = { ...mockUser, interests: newInterests };
      mockUserService.updateUser.mockResolvedValue(updatedUser);

      const { result } = renderHook(() => useUpdateUser(), {
        wrapper: TestQueryWrapper,
      });

      const updateData = { id: "user1", user: { interests: newInterests } };

      result.current.mutate(updateData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockUserService.updateUser).toHaveBeenCalledWith("user1", {
        interests: newInterests,
      });
      expect(result.current.data).toEqual(updatedUser);
    });
  });
});
