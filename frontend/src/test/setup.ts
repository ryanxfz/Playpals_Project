import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock environment variables
vi.stubEnv("VITE_MAPBOX_ACCESS_TOKEN", "test_token");

// Mock fetch globally
global.fetch = vi.fn();

// Mock geolocation
Object.defineProperty(global.navigator, "geolocation", {
  value: {
    getCurrentPosition: vi.fn(),
    watchPosition: vi.fn(),
    clearWatch: vi.fn(),
  },
});
