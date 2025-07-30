import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { useGameForm } from "@/hooks/useGameForm";
import * as useUserHook from "@/hooks/useUser";
import * as useActivitiesHook from "@/hooks/useActivities";
import * as useGeocodingHook from "@/hooks/useGeocoding";

// Mock the dependencies
vi.mock("@/hooks/useUser");
vi.mock("@/hooks/useActivities");
vi.mock("@/hooks/useGeocoding");
vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockSportTypes = [
  {
    _id: "sport1",
    sportName: "Football",
    description: "Football sport",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: "sport2",
    sportName: "Tennis",
    description: "Tennis sport",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockCurrentUser = {
  _id: "user1",
  name: "Test User",
  email: "test@test.com",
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

describe("useGameForm", () => {
  const mockGeocodeAddress = vi.fn();
  const mockCreateGameMutate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock localStorage
    Object.defineProperty(window, "localStorage", {
      value: {
        getItem: vi.fn(() => "mock-token"),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
      writable: true,
    });

    // Mock useCurrentUser
    vi.mocked(useUserHook.useCurrentUser).mockReturnValue({
      data: mockCurrentUser,
      isLoading: false,
      isError: false,
      error: null,
      isPending: false,
      isSuccess: true,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useUserHook.useCurrentUser>);

    // Mock useSportTypes
    vi.mocked(useActivitiesHook.useSportTypes).mockReturnValue({
      data: mockSportTypes,
      isLoading: false,
      error: null,
      isPending: false,
      isSuccess: true,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useActivitiesHook.useSportTypes>);

    // Mock useCreateGame
    vi.mocked(useActivitiesHook.useCreateGame).mockReturnValue({
      mutate: mockCreateGameMutate,
      isLoading: false,
      isError: false,
      error: null,
      isPending: false,
      isSuccess: false,
      reset: vi.fn(),
    } as unknown as ReturnType<typeof useActivitiesHook.useCreateGame>);

    // Mock useGeocoding
    vi.mocked(useGeocodingHook.useGeocoding).mockReturnValue({
      geocodeAddress: mockGeocodeAddress,
      reverseGeocode: vi.fn(),
      isGeocoding: false,
      geocodingError: null,
    });
  });

  it("should initialize with default values", () => {
    const { result } = renderHook(() => useGameForm(), {
      wrapper: TestQueryWrapper,
    });

    expect(result.current.isFormValid).toBe(false);
    expect(result.current.selectedLocation).toBeNull();
    expect(result.current.form.getValues()).toEqual({
      title: "",
      description: "",
      sport: "",
      time: "",
      location: "",
      maxPlayers: 2,
    });
  });

  it("should validate form correctly", async () => {
    const { result } = renderHook(() => useGameForm(), {
      wrapper: TestQueryWrapper,
    });

    // Form should be invalid initially
    expect(result.current.isFormValid).toBe(false);

    // Fill in valid form data
    await act(async () => {
      result.current.form.setValue("title", "Test Game");
      result.current.form.setValue("sport", "sport1");
      result.current.form.setValue("date", new Date());
      result.current.form.setValue("time", "10:00");
      result.current.form.setValue("location", "Test Location");
      result.current.form.setValue("maxPlayers", 8);
    });

    await waitFor(() => {
      expect(result.current.isFormValid).toBe(true);
    });
  });

  it("should handle location from map", async () => {
    const { result } = renderHook(() => useGameForm(), {
      wrapper: TestQueryWrapper,
    });

    const locationData = {
      address: "123 Test Street",
      latitude: 40.7128,
      longitude: -74.006,
      venueName: "Test Stadium",
      sportType: "Football",
    };

    await act(async () => {
      result.current.handleLocationFromMap(locationData);
    });

    expect(result.current.form.getValues("location")).toBe("Test Stadium");
    expect(result.current.selectedLocation).toEqual({
      latitude: 40.7128,
      longitude: -74.006,
      display_name: "Test Stadium",
      full_address: "123 Test Street",
      venueName: "Test Stadium",
    });
    expect(result.current.form.getValues("sport")).toBe("sport1");
  });

  it("should handle location from map without venue name", async () => {
    const { result } = renderHook(() => useGameForm(), {
      wrapper: TestQueryWrapper,
    });

    const locationData = {
      address: "123 Test Street",
      latitude: 40.7128,
      longitude: -74.006,
    };

    await act(async () => {
      result.current.handleLocationFromMap(locationData);
    });

    expect(result.current.form.getValues("location")).toBe("123 Test Street");
    expect(result.current.selectedLocation).toEqual({
      latitude: 40.7128,
      longitude: -74.006,
      display_name: "123 Test Street",
      full_address: "123 Test Street",
      venueName: undefined,
    });
  });

  it("should handle location input change with debouncing", async () => {
    vi.useFakeTimers();

    const { result } = renderHook(() => useGameForm(), {
      wrapper: TestQueryWrapper,
    });

    const mockGeocodingResult = {
      latitude: 40.7128,
      longitude: -74.006,
      display_name: "New York, NY",
      full_address: "New York, NY, USA",
    };

    mockGeocodeAddress.mockResolvedValue(mockGeocodingResult);

    // Call handleLocationChange
    act(() => {
      result.current.handleLocationChange("New York");
    });

    // Verify geocoding hasn't been called yet (debounced)
    expect(mockGeocodeAddress).not.toHaveBeenCalled();

    // Fast-forward timer to trigger debounced geocoding
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });

    // Now verify geocoding was called
    expect(mockGeocodeAddress).toHaveBeenCalledWith("New York");

    vi.useRealTimers();
  });

  it("should clear location when input is short", async () => {
    const { result } = renderHook(() => useGameForm(), {
      wrapper: TestQueryWrapper,
    });

    // First set a location
    await act(async () => {
      result.current.handleLocationFromMap({
        address: "123 Test Street",
        latitude: 40.7128,
        longitude: -74.006,
      });
    });

    expect(result.current.selectedLocation).not.toBeNull();

    // Then clear it with short input
    await act(async () => {
      result.current.handleLocationChange("abc");
    });

    expect(result.current.selectedLocation).toBeNull();
  });

  it("should handle form reset", async () => {
    const { result } = renderHook(() => useGameForm(), {
      wrapper: TestQueryWrapper,
    });

    // Fill form with data
    await act(async () => {
      result.current.form.setValue("title", "Test Game");
      result.current.form.setValue("sport", "sport1");
      result.current.handleLocationFromMap({
        address: "123 Test Street",
        latitude: 40.7128,
        longitude: -74.006,
      });
    });

    // Reset form using the form's reset method
    await act(async () => {
      result.current.form.reset();
    });

    expect(result.current.form.getValues()).toEqual({
      title: "",
      description: "",
      sport: "",
      time: "",
      location: "",
      maxPlayers: 2,
    });
  });

  it("should handle geocoding error", async () => {
    vi.mocked(useGeocodingHook.useGeocoding).mockReturnValue({
      geocodeAddress: mockGeocodeAddress,
      reverseGeocode: vi.fn(),
      isGeocoding: false,
      geocodingError: "Geocoding failed",
    });

    const { result } = renderHook(() => useGameForm(), {
      wrapper: TestQueryWrapper,
    });

    // The error should be handled internally by the hook
    expect(result.current.isGeocoding).toBe(false);
  });

  it("should disable form validation when geocoding", () => {
    vi.mocked(useGeocodingHook.useGeocoding).mockReturnValue({
      geocodeAddress: mockGeocodeAddress,
      reverseGeocode: vi.fn(),
      isGeocoding: true,
      geocodingError: null,
    });

    const { result } = renderHook(() => useGameForm(), {
      wrapper: TestQueryWrapper,
    });

    // Even with valid form data, should be invalid when geocoding
    act(() => {
      result.current.form.setValue("title", "Test Game");
      result.current.form.setValue("sport", "sport1");
      result.current.form.setValue("date", new Date());
      result.current.form.setValue("time", "10:00");
      result.current.form.setValue("location", "Test Location");
      result.current.form.setValue("maxPlayers", 8);
    });

    expect(result.current.isFormValid).toBe(false);
  });
});
