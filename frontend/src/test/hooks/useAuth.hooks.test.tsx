import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { useLogin } from "@/hooks/useLogin";
import { useRegister } from "@/hooks/useRegister";
import {
  authApi,
  type LoginRequest,
  type RegisterRequest,
} from "@/services/auth.service";

// Test for login and register

// Mock the auth service
vi.mock("@/services/auth.service");

const mockAuthApi = vi.mocked(authApi);

const mockUser = {
  _id: "user1",
  name: "Test User",
  email: "test@test.com",
  bio: "Test bio",
  interests: ["football", "tennis"],
};

const mockAuthResponse = {
  success: true,
  message: "Login successful",
  data: {
    user: mockUser,
    token: "mock-jwt-token",
  },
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

describe("Authentication hooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("useLogin", () => {
    const loginCredentials: LoginRequest = {
      email: "test@test.com",
      password: "password123",
    };

    it("should login successfully", async () => {
      mockAuthApi.login.mockResolvedValue(mockAuthResponse);

      const { result } = renderHook(() => useLogin(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(loginCredentials);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockAuthApi.login).toHaveBeenCalledWith(loginCredentials);
      expect(result.current.data).toEqual(mockAuthResponse);
    });

    it("should handle login error", async () => {
      const error = new Error("Invalid credentials");
      mockAuthApi.login.mockRejectedValue(error);

      const { result } = renderHook(() => useLogin(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(loginCredentials);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });

    it("should handle network errors", async () => {
      const networkError = new Error("Network request failed");
      mockAuthApi.login.mockRejectedValue(networkError);

      const { result } = renderHook(() => useLogin(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(loginCredentials);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(networkError);
    });

    it("should handle validation errors", async () => {
      const validationError = new Error("Email is required");
      mockAuthApi.login.mockRejectedValue(validationError);

      const invalidCredentials = {
        email: "",
        password: "password123",
      };

      const { result } = renderHook(() => useLogin(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(invalidCredentials);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(validationError);
    });

    it("should track loading state correctly", async () => {
      // Create a promise that we can control
      let resolvePromise: (value: typeof mockAuthResponse) => void;
      const controlledPromise = new Promise<typeof mockAuthResponse>(
        (resolve) => {
          resolvePromise = resolve;
        }
      );

      mockAuthApi.login.mockReturnValue(controlledPromise);

      const { result } = renderHook(() => useLogin(), {
        wrapper: TestQueryWrapper,
      });

      // Start the mutation and immediately check loading state
      result.current.mutate(loginCredentials);

      // Wait for the mutation to start
      await waitFor(() => {
        expect(result.current.isPending).toBe(true);
      });

      // Resolve the promise
      resolvePromise!(mockAuthResponse);

      // Wait for completion
      await waitFor(() => {
        expect(result.current.isPending).toBe(false);
        expect(result.current.isSuccess).toBe(true);
      });
    });
  });

  describe("useRegister", () => {
    const registerData: RegisterRequest = {
      name: "Test User",
      email: "test@test.com",
      password: "password123",
    };

    it("should register successfully", async () => {
      mockAuthApi.register.mockResolvedValue(mockAuthResponse);

      const { result } = renderHook(() => useRegister(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(registerData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockAuthApi.register).toHaveBeenCalledWith(registerData);
      expect(result.current.data).toEqual(mockAuthResponse);
    });

    it("should handle registration error", async () => {
      const error = new Error("Email already exists");
      mockAuthApi.register.mockRejectedValue(error);

      const { result } = renderHook(() => useRegister(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(registerData);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });

    it("should handle validation errors", async () => {
      const validationError = new Error(
        "Password must be at least 6 characters"
      );
      mockAuthApi.register.mockRejectedValue(validationError);

      const invalidData = {
        name: "Test User",
        email: "test@test.com",
        password: "123", // Too short
      };

      const { result } = renderHook(() => useRegister(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(invalidData);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(validationError);
    });

    it("should handle server errors", async () => {
      const serverError = new Error("Internal server error");
      mockAuthApi.register.mockRejectedValue(serverError);

      const { result } = renderHook(() => useRegister(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(registerData);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(serverError);
    });

    it("should track loading state correctly", async () => {
      let resolvePromise: (value: typeof mockAuthResponse) => void;
      const controlledPromise = new Promise<typeof mockAuthResponse>(
        (resolve) => {
          resolvePromise = resolve;
        }
      );

      mockAuthApi.register.mockReturnValue(controlledPromise);

      const { result } = renderHook(() => useRegister(), {
        wrapper: TestQueryWrapper,
      });

      // Start the mutation and immediately check loading state
      result.current.mutate(registerData);

      // Wait for the mutation to start
      await waitFor(() => {
        expect(result.current.isPending).toBe(true);
      });

      // Resolve the promise
      resolvePromise!(mockAuthResponse);

      // Wait for completion
      await waitFor(() => {
        expect(result.current.isPending).toBe(false);
        expect(result.current.isSuccess).toBe(true);
      });
    });

    it("should handle user data with optional fields", async () => {
      const registerDataWithOptionals = {
        ...registerData,
        bio: "I love sports",
        interests: ["football", "tennis"],
      };

      const responseWithOptionals = {
        ...mockAuthResponse,
        data: {
          ...mockAuthResponse.data,
          user: {
            ...mockUser,
            bio: "I love sports",
            interests: ["football", "tennis"],
          },
        },
      };

      mockAuthApi.register.mockResolvedValue(responseWithOptionals);

      const { result } = renderHook(() => useRegister(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(registerDataWithOptionals);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockAuthApi.register).toHaveBeenCalledWith(
        registerDataWithOptionals
      );
      expect(result.current.data).toEqual(responseWithOptionals);
    });
  });
});
