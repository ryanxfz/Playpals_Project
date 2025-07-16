import { describe, it, expect, vi, beforeEach } from "vitest";
import { authApi, AuthError } from "../auth.service";
import { API_BASE_URL } from "@/constants";

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("Auth Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("login", () => {
    it("should successfully login with valid credentials", async () => {
      const mockResponse = {
        success: true,
        message: "Login successful",
        data: {
          user: {
            _id: "123",
            name: "John Doe",
            email: "john@example.com",
            bio: "Test bio",
            interests: ["soccer", "tennis"],
          },
          token: "mock-jwt-token",
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const credentials = {
        email: "john@example.com",
        password: "password123",
      };

      const result = await authApi.login(credentials);

      expect(mockFetch).toHaveBeenCalledWith(`${API_BASE_URL}/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      expect(result).toEqual(mockResponse);
    });

    it("should throw error on failed login", async () => {
      const errorMessage = "Invalid credentials";

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ message: errorMessage }),
      });

      const credentials = {
        email: "john@example.com",
        password: "wrongpassword",
      };

      await expect(authApi.login(credentials)).rejects.toThrow(errorMessage);
    });

    it("should throw generic error when no error message provided", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({}),
      });

      const credentials = {
        email: "john@example.com",
        password: "wrongpassword",
      };

      await expect(authApi.login(credentials)).rejects.toThrow("Login failed");
    });
  });

  describe("register", () => {
    it("should successfully register a new user", async () => {
      const mockResponse = {
        success: true,
        message: "Registration successful",
        data: {
          user: {
            _id: "123",
            name: "Jane Doe",
            email: "jane@example.com",
            bio: "",
            interests: [],
          },
          token: "mock-jwt-token",
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const userData = {
        name: "Jane Doe",
        email: "jane@example.com",
        password: "password123",
      };

      const result = await authApi.register(userData);

      expect(mockFetch).toHaveBeenCalledWith(`${API_BASE_URL}/user/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      expect(result).toEqual(mockResponse);
    });

    it("should throw error on failed registration", async () => {
      const errorMessage = "Email already exists";

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ message: errorMessage }),
      });

      const userData = {
        name: "Jane Doe",
        email: "jane@example.com",
        password: "password123",
      };

      await expect(authApi.register(userData)).rejects.toThrow(errorMessage);
    });

    it("should handle registration error when json parsing fails", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.reject(new Error("Parse error")),
      });

      const userData = {
        name: "Jane Doe",
        email: "jane@example.com",
        password: "password123",
      };

      await expect(authApi.register(userData)).rejects.toThrow(
        "Registration failed"
      );
    });
  });

  describe("getCurrentUser", () => {
    it("should successfully fetch current user", async () => {
      const mockUser = {
        _id: "123",
        name: "John Doe",
        email: "john@example.com",
        bio: "Test bio",
        interests: ["soccer", "tennis"],
        createdAt: "2023-01-01T00:00:00.000Z",
        updatedAt: "2023-01-01T00:00:00.000Z",
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockUser),
      });

      const token = "mock-jwt-token";
      const result = await authApi.getCurrentUser(token);

      expect(mockFetch).toHaveBeenCalledWith(`${API_BASE_URL}/user/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      expect(result).toEqual(mockUser);
    });

    it("should throw unauthorized error on 401 status", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ message: "Unauthorized" }),
      });

      const token = "invalid-token";

      await expect(authApi.getCurrentUser(token)).rejects.toThrow(
        "Unauthorized access - please log in again"
      );
    });

    it("should throw generic error on other failed responses", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.resolve({ message: "Server error" }),
      });

      const token = "mock-jwt-token";

      await expect(authApi.getCurrentUser(token)).rejects.toThrow(
        "Failed to fetch user"
      );
    });
  });

  describe("AuthError", () => {
    it("should create AuthError with correct name and message", () => {
      const message = "Authentication failed";
      const error = new AuthError(message);

      expect(error.name).toBe("AuthError");
      expect(error.message).toBe(message);
      expect(error).toBeInstanceOf(Error);
    });
  });
});
