import { renderHook } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  useActivityLocations,
  useHostedLocations,
} from "@/hooks/useActivityLocations";
import type { IActivity } from "@/services/activity.service";
import type { ISportType } from "@/services/sporttype.service";

// Mock data
const mockSportTypes: ISportType[] = [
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

const mockActivities: IActivity[] = [
  {
    _id: "activity1",
    title: "Football Game",
    description: "Fun football game",
    date: new Date(),
    sportType: "sport1",
    venue: {
      _id: "venue1",
      name: "Stadium",
      address: "123 Stadium St",
      location: {
        latitude: 40.7128,
        longitude: -74.006,
      },
    },
    maxPlayers: 10,
    hostId: "host1",
    status: "UPCOMING",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    _id: "activity2",
    title: "Tennis Match",
    description: "Tennis match",
    date: new Date(),
    sportType: "sport2",
    venue: {
      _id: "venue2",
      name: "Custom Location",
      address: "456 Custom St, New York, NY",
      location: {
        latitude: 40.7589,
        longitude: -73.9851,
      },
    },
    maxPlayers: 4,
    hostId: "host2",
    status: "UPCOMING",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

describe("useActivityLocations", () => {
  let mockSetHostedVenueLocations: ReturnType<typeof vi.fn>;
  let mockSetCustomHostedLocations: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockSetHostedVenueLocations = vi.fn();
    mockSetCustomHostedLocations = vi.fn();
  });

  it("should process activities and set venue and custom locations", () => {
    renderHook(() =>
      useActivityLocations(
        mockActivities,
        mockSportTypes,
        mockSetHostedVenueLocations,
        mockSetCustomHostedLocations
      )
    );

    expect(mockSetHostedVenueLocations).toHaveBeenCalled();
    expect(mockSetCustomHostedLocations).toHaveBeenCalled();

    // Check that venue locations were set (first activity - stadium)
    const venueLocationCall = mockSetHostedVenueLocations.mock.calls[0][0];
    expect(typeof venueLocationCall).toBe("function");

    // Check that custom locations were set (second activity - custom location)
    const customLocationCall = mockSetCustomHostedLocations.mock.calls[0][0];
    expect(typeof customLocationCall).toBe("function");
  });

  it("should handle empty activities array", () => {
    renderHook(() =>
      useActivityLocations(
        [],
        mockSportTypes,
        mockSetHostedVenueLocations,
        mockSetCustomHostedLocations
      )
    );

    expect(mockSetHostedVenueLocations).toHaveBeenCalled();
    expect(mockSetCustomHostedLocations).toHaveBeenCalled();
  });

  it("should handle empty sport types array", () => {
    renderHook(() =>
      useActivityLocations(
        mockActivities,
        [],
        mockSetHostedVenueLocations,
        mockSetCustomHostedLocations
      )
    );

    // Should not call setters when sport types are empty
    expect(mockSetHostedVenueLocations).not.toHaveBeenCalled();
    expect(mockSetCustomHostedLocations).not.toHaveBeenCalled();
  });

  it("should skip activities with string venue IDs", () => {
    const activitiesWithStringVenues: IActivity[] = [
      {
        ...mockActivities[0],
        venue: "venue-id-string",
      },
    ];

    renderHook(() =>
      useActivityLocations(
        activitiesWithStringVenues,
        mockSportTypes,
        mockSetHostedVenueLocations,
        mockSetCustomHostedLocations
      )
    );

    expect(mockSetHostedVenueLocations).toHaveBeenCalled();
    expect(mockSetCustomHostedLocations).toHaveBeenCalled();
  });

  it("should skip activities without location data", () => {
    const activitiesWithoutLocation: IActivity[] = [
      {
        ...mockActivities[0],
        venue: {
          _id: "venue1",
          name: "Stadium",
          address: "123 Stadium St",
          // location is missing
        },
      },
    ];

    renderHook(() =>
      useActivityLocations(
        activitiesWithoutLocation,
        mockSportTypes,
        mockSetHostedVenueLocations,
        mockSetCustomHostedLocations
      )
    );

    expect(mockSetHostedVenueLocations).toHaveBeenCalled();
    expect(mockSetCustomHostedLocations).toHaveBeenCalled();
  });
});

describe("useHostedLocations", () => {
  let mockSetHostedLocations: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockSetHostedLocations = vi.fn();
  });

  it("should process activities and set hosted locations", () => {
    renderHook(() =>
      useHostedLocations(mockActivities, mockSportTypes, mockSetHostedLocations)
    );

    expect(mockSetHostedLocations).toHaveBeenCalled();

    // Check that the setter was called with a function
    const setterCall = mockSetHostedLocations.mock.calls[0][0];
    expect(typeof setterCall).toBe("function");
  });

  it("should handle empty activities array", () => {
    renderHook(() =>
      useHostedLocations([], mockSportTypes, mockSetHostedLocations)
    );

    expect(mockSetHostedLocations).toHaveBeenCalled();
  });

  it("should handle empty sport types array", () => {
    renderHook(() =>
      useHostedLocations(mockActivities, [], mockSetHostedLocations)
    );

    // Should not call setter when sport types are empty
    expect(mockSetHostedLocations).not.toHaveBeenCalled();
  });

  it("should preserve temporary locations when updating", () => {
    const existingLocations = [
      {
        latitude: 40.0,
        longitude: -74.0,
        sportType: "Football",
        address: "Temp Location",
        isCustomLocation: false,
        isPersistent: false, // Temporary location
      },
    ];

    // Mock the setter to simulate existing state
    mockSetHostedLocations.mockImplementation((updater) => {
      if (typeof updater === "function") {
        const result = updater(existingLocations);
        expect(result).toContain(existingLocations[0]); // Temporary location should be preserved
      }
    });

    renderHook(() =>
      useHostedLocations(mockActivities, mockSportTypes, mockSetHostedLocations)
    );

    expect(mockSetHostedLocations).toHaveBeenCalled();
  });
});
