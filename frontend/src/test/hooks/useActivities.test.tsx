import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import {
  useSportTypes,
  useActivities,
  useActivitiesByHost,
  useCreateActivity,
  useCreateVenue,
  useJoinActivity,
} from "@/hooks/useActivities";
import { activityService } from "@/services/activity.service";
import { venueService } from "@/services/venue.service";
import { sportTypeService } from "@/services/sporttype.service";
import { userActivityService } from "@/services/useractivity.service";

// Mock the services
vi.mock("@/services/activity.service");
vi.mock("@/services/venue.service");
vi.mock("@/services/sporttype.service");
vi.mock("@/services/useractivity.service");

const mockActivityService = vi.mocked(activityService);
const mockVenueService = vi.mocked(venueService);
const mockSportTypeService = vi.mocked(sportTypeService);
const mockUserActivityService = vi.mocked(userActivityService);

// Mock data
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

const mockActivities = [
  {
    _id: "activity1",
    title: "Football Game",
    description: "Fun football game",
    date: new Date(),
    sportType: "sport1",
    venue: "venue1",
    maxPlayers: 10,
    hostId: "host1",
    status: "UPCOMING" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockVenue = {
  _id: "venue1",
  name: "Test Stadium",
  address: "123 Test St",
  location: {
    latitude: 40.7128,
    longitude: -74.006,
  },
  createdAt: new Date(),
  updatedAt: new Date(),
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

describe("useActivities hooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("useSportTypes", () => {
    it("should fetch sport types successfully", async () => {
      mockSportTypeService.getAllSportTypes.mockResolvedValue(mockSportTypes);

      const { result } = renderHook(() => useSportTypes(), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockSportTypes);
      expect(mockSportTypeService.getAllSportTypes).toHaveBeenCalledOnce();
    });

    it("should handle sport types fetch error", async () => {
      const error = new Error("Failed to fetch sport types");
      mockSportTypeService.getAllSportTypes.mockRejectedValue(error);

      const { result } = renderHook(() => useSportTypes(), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });

  describe("useActivities", () => {
    it("should fetch activities successfully", async () => {
      mockActivityService.getAllActivities.mockResolvedValue(mockActivities);

      const { result } = renderHook(() => useActivities(), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockActivities);
      expect(mockActivityService.getAllActivities).toHaveBeenCalledOnce();
    });

    it("should handle activities fetch error", async () => {
      const error = new Error("Failed to fetch activities");
      mockActivityService.getAllActivities.mockRejectedValue(error);

      const { result } = renderHook(() => useActivities(), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });

  describe("useActivitiesByHost", () => {
    const hostId = "host1";

    it("should fetch activities by host successfully", async () => {
      mockActivityService.getActivitiesByHost.mockResolvedValue(mockActivities);

      const { result } = renderHook(() => useActivitiesByHost(hostId), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockActivities);
      expect(mockActivityService.getActivitiesByHost).toHaveBeenCalledWith(
        hostId
      );
    });

    it("should not fetch when hostId is not provided", () => {
      const { result } = renderHook(() => useActivitiesByHost(undefined), {
        wrapper: TestQueryWrapper,
      });

      expect(result.current.status).toBe("pending");
      expect(mockActivityService.getActivitiesByHost).not.toHaveBeenCalled();
    });
  });

  describe("useCreateVenue", () => {
    it("should create venue successfully", async () => {
      mockVenueService.createVenue.mockResolvedValue(mockVenue);

      const { result } = renderHook(() => useCreateVenue(), {
        wrapper: TestQueryWrapper,
      });

      const venueData = {
        name: "Test Stadium",
        address: "123 Test St",
        location: {
          latitude: 40.7128,
          longitude: -74.006,
        },
      };

      result.current.mutate(venueData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockVenueService.createVenue).toHaveBeenCalledWith(venueData);
      expect(result.current.data).toEqual(mockVenue);
    });

    it("should handle venue creation error", async () => {
      const error = new Error("Failed to create venue");
      mockVenueService.createVenue.mockRejectedValue(error);

      const { result } = renderHook(() => useCreateVenue(), {
        wrapper: TestQueryWrapper,
      });

      const venueData = {
        name: "Test Stadium",
        address: "123 Test St",
        location: {
          latitude: 40.7128,
          longitude: -74.006,
        },
      };

      result.current.mutate(venueData);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });

  describe("useCreateActivity", () => {
    it("should create activity successfully", async () => {
      const newActivity = mockActivities[0];
      mockActivityService.createActivity.mockResolvedValue(newActivity);

      const { result } = renderHook(() => useCreateActivity(), {
        wrapper: TestQueryWrapper,
      });

      const activityData = {
        title: "Football Game",
        description: "Fun football game",
        date: new Date(),
        sportType: "sport1",
        venue: "venue1",
        maxPlayers: 10,
        hostId: "host1",
        status: "UPCOMING" as const,
      };

      result.current.mutate(activityData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockActivityService.createActivity).toHaveBeenCalledWith(
        activityData
      );
      expect(result.current.data).toEqual(newActivity);
    });

    it("should handle activity creation error", async () => {
      const error = new Error("Failed to create activity");
      mockActivityService.createActivity.mockRejectedValue(error);

      const { result } = renderHook(() => useCreateActivity(), {
        wrapper: TestQueryWrapper,
      });

      const activityData = {
        title: "Football Game",
        description: "Fun football game",
        date: new Date(),
        sportType: "sport1",
        venue: "venue1",
        maxPlayers: 10,
        hostId: "host1",
        status: "UPCOMING" as const,
      };

      result.current.mutate(activityData);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });

  describe("useJoinActivity", () => {
    it("should join activity successfully", async () => {
      const userActivityData = {
        userId: "user1",
        activityId: "activity1",
      };

      const joinedActivity = {
        _id: "useractivity1",
        ...userActivityData,
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUserActivityService.joinActivity.mockResolvedValue(joinedActivity);

      const { result } = renderHook(() => useJoinActivity(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(userActivityData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockUserActivityService.joinActivity).toHaveBeenCalledWith(
        userActivityData
      );
      expect(result.current.data).toEqual(joinedActivity);
    });

    it("should handle join activity error", async () => {
      const error = new Error("Failed to join activity");
      mockUserActivityService.joinActivity.mockRejectedValue(error);

      const { result } = renderHook(() => useJoinActivity(), {
        wrapper: TestQueryWrapper,
      });

      const userActivityData = {
        userId: "user1",
        activityId: "activity1",
      };

      result.current.mutate(userActivityData);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });
});
