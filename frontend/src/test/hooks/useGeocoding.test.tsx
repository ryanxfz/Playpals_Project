import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useGeocoding, type GeocodingResult } from "@/hooks/useGeocoding";
import { geocodingService } from "@/services/geocoding.service";

// Mock the geocoding service
vi.mock("@/services/geocoding.service");

// Mock global fetch for reverseGeocode tests
const mockFetch = vi.fn();
global.fetch = mockFetch;

const mockGeocodingService = vi.mocked(geocodingService);

const mockSearchResults = [
  {
    id: "place.123",
    type: "Feature" as const,
    place_type: ["place"],
    relevance: 0.99,
    properties: {
      name: "New York",
      address: "New York, NY, USA",
    },
    text: "New York",
    place_name: "New York, NY, USA",
    center: [-74.006, 40.7128] as [number, number],
    geometry: {
      type: "Point" as const,
      coordinates: [-74.006, 40.7128] as [number, number],
    },
  },
];

describe("useGeocoding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockClear();
  });

  it("should initialize with default state", () => {
    const { result } = renderHook(() => useGeocoding());

    expect(result.current).toBeTruthy();
    expect(result.current.isGeocoding).toBe(false);
    expect(result.current.geocodingError).toBeNull();
    expect(typeof result.current.geocodeAddress).toBe("function");
    expect(typeof result.current.reverseGeocode).toBe("function");
  });

  describe("geocodeAddress", () => {
    it("should geocode address successfully", async () => {
      mockGeocodingService.searchPlaces.mockResolvedValue(mockSearchResults);

      const { result } = renderHook(() => useGeocoding());

      let geocodingResult: GeocodingResult | null = null;

      await act(async () => {
        geocodingResult = await result.current.geocodeAddress("New York");
      });

      expect(result.current.isGeocoding).toBe(false);
      expect(result.current.geocodingError).toBeNull();
      expect(geocodingResult).toEqual({
        longitude: -74.006,
        latitude: 40.7128,
        display_name: "New York, NY, USA",
        full_address: "New York, NY, USA",
        place_name: "New York",
      });
      expect(mockGeocodingService.searchPlaces).toHaveBeenCalledWith(
        "New York",
        undefined,
        {
          country: "DE",
          limit: 1,
          types: "address,poi,address",
          language: "en",
        }
      );
    });

    it("should handle empty address", async () => {
      const { result } = renderHook(() => useGeocoding());

      let geocodingResult: GeocodingResult | null = null;

      await act(async () => {
        geocodingResult = await result.current.geocodeAddress("");
      });

      expect(geocodingResult).toBeNull();
      expect(mockGeocodingService.searchPlaces).not.toHaveBeenCalled();
    });

    it("should handle geocoding error", async () => {
      const error = new Error("Geocoding failed");
      mockGeocodingService.searchPlaces.mockRejectedValue(error);

      const { result } = renderHook(() => useGeocoding());

      expect(result.current).toBeTruthy();
      expect(result.current.geocodeAddress).toBeTruthy();

      let geocodingResult: GeocodingResult | null = null;

      await act(async () => {
        geocodingResult = await result.current.geocodeAddress(
          "Invalid Address"
        );
      });

      expect(result.current.isGeocoding).toBe(false);
      expect(result.current.geocodingError).toBe("Geocoding failed");
      expect(geocodingResult).toBeNull();
    });

    it("should handle empty search results", async () => {
      mockGeocodingService.searchPlaces.mockResolvedValue([]);

      const { result } = renderHook(() => useGeocoding());

      expect(result.current).toBeTruthy();
      expect(result.current.geocodeAddress).toBeTruthy();

      let geocodingResult: GeocodingResult | null = null;

      await act(async () => {
        geocodingResult = await result.current.geocodeAddress("Unknown Place");
      });

      expect(result.current.isGeocoding).toBe(false);
      expect(result.current.geocodingError).toBe("Address not found");
      expect(geocodingResult).toBeNull();
    });

    it("should set loading state during geocoding", async () => {
      let resolvePromise: (value: typeof mockSearchResults) => void;
      const controlledPromise = new Promise<typeof mockSearchResults>(
        (resolve) => {
          resolvePromise = resolve;
        }
      );

      mockGeocodingService.searchPlaces.mockReturnValue(controlledPromise);

      const { result } = renderHook(() => useGeocoding());

      // Start geocoding without awaiting
      let geocodingPromise: Promise<void>;
      act(() => {
        geocodingPromise = (async () => {
          await result.current.geocodeAddress("New York");
        })();
      });

      // Should be loading initially
      await act(async () => {
        expect(result.current.isGeocoding).toBe(true);
        expect(result.current.geocodingError).toBeNull();
      });

      // Resolve the promise
      await act(async () => {
        resolvePromise!(mockSearchResults);
        await geocodingPromise;
      });

      // Should no longer be loading
      expect(result.current.isGeocoding).toBe(false);
    });
  });

  describe("reverseGeocode", () => {
    it("should reverse geocode coordinates successfully", async () => {
      const mockResponse = {
        features: [
          {
            place_name: "New York, NY, USA",
            text: "New York",
          },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      const { result } = renderHook(() => useGeocoding());

      expect(result.current).toBeTruthy();
      expect(result.current.reverseGeocode).toBeTruthy();

      let geocodingResult: GeocodingResult | null = null;

      await act(async () => {
        geocodingResult = await result.current.reverseGeocode(40.7128, -74.006);
      });

      expect(result.current.isGeocoding).toBe(false);
      expect(result.current.geocodingError).toBeNull();
      expect(geocodingResult).toEqual({
        longitude: -74.006,
        latitude: 40.7128,
        display_name: "New York, NY, USA",
        full_address: "New York, NY, USA",
        place_name: "New York",
      });
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("/-74.006,40.7128.json")
      );
    });

    it("should handle reverse geocoding error", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      const { result } = renderHook(() => useGeocoding());

      expect(result.current).toBeTruthy();
      expect(result.current.reverseGeocode).toBeTruthy();

      let geocodingResult: GeocodingResult | null = null;

      await act(async () => {
        geocodingResult = await result.current.reverseGeocode(0, 0);
      });

      expect(result.current.isGeocoding).toBe(false);
      expect(result.current.geocodingError).toBe("Failed to get address");
      expect(geocodingResult).toBeNull();
    });

    it("should handle empty reverse geocoding results", async () => {
      const mockResponse = {
        features: [],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      });

      // Mock the fallback geocoding as well
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ display_name: null }),
      });

      const { result } = renderHook(() => useGeocoding());

      expect(result.current).toBeTruthy();
      expect(result.current.reverseGeocode).toBeTruthy();

      let geocodingResult: GeocodingResult | null = null;

      await act(async () => {
        geocodingResult = await result.current.reverseGeocode(0, 0);
      });

      expect(result.current.isGeocoding).toBe(false);
      expect(result.current.geocodingError).toBe("Address not found");
      expect(geocodingResult).toBeNull();
    });
  });

  it("should clear error state on successful geocoding", async () => {
    const { result } = renderHook(() => useGeocoding());

    // First, cause an error
    const error = new Error("First error");
    mockGeocodingService.searchPlaces.mockRejectedValueOnce(error);

    await act(async () => {
      await result.current.geocodeAddress("Bad Address");
    });

    expect(result.current.geocodingError).toBe("First error");

    // Then, successful geocoding should clear error
    mockGeocodingService.searchPlaces.mockResolvedValueOnce(mockSearchResults);

    await act(async () => {
      await result.current.geocodeAddress("Good Address");
    });

    expect(result.current.geocodingError).toBeNull();
  });

  it("should handle whitespace-only addresses", async () => {
    const { result } = renderHook(() => useGeocoding());

    let geocodingResult: GeocodingResult | null = null;

    await act(async () => {
      geocodingResult = await result.current.geocodeAddress("   ");
    });

    expect(geocodingResult).toBeNull();
    expect(mockGeocodingService.searchPlaces).not.toHaveBeenCalled();
  });
});
