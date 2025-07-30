import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import {
  useGetAllSportTypes,
  useGetSportTypeById,
  useGetSportTypesByMultipleIds,
  useCreateSportType,
  useUpdateSportType,
  useDeleteSportType,
} from "@/hooks/useSportType";
import { sportTypeService } from "@/services/sporttype.service";

// Mock the service
vi.mock("@/services/sporttype.service");

const mockSportTypeService = vi.mocked(sportTypeService);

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
  {
    _id: "sport3",
    sportName: "Basketball",
    description: "Basketball sport",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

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

describe("useSportType hooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("useGetAllSportTypes", () => {
    it("should fetch all sport types successfully", async () => {
      mockSportTypeService.getAllSportTypes.mockResolvedValue(mockSportTypes);

      const { result } = renderHook(() => useGetAllSportTypes(), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockSportTypes);
      expect(mockSportTypeService.getAllSportTypes).toHaveBeenCalledOnce();
    });

    it("should handle fetch error", async () => {
      const error = new Error("Failed to fetch sport types");
      mockSportTypeService.getAllSportTypes.mockRejectedValue(error);

      const { result } = renderHook(() => useGetAllSportTypes(), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });

  describe("useGetSportTypeById", () => {
    const sportTypeId = "sport1";

    it("should fetch sport type by id successfully", async () => {
      const sportType = mockSportTypes[0];
      mockSportTypeService.getSportTypeById.mockResolvedValue(sportType);

      const { result } = renderHook(() => useGetSportTypeById(sportTypeId), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(sportType);
      expect(mockSportTypeService.getSportTypeById).toHaveBeenCalledWith(
        sportTypeId
      );
    });

    it("should not fetch when id is not provided", () => {
      const { result } = renderHook(() => useGetSportTypeById(undefined), {
        wrapper: TestQueryWrapper,
      });

      expect(result.current.status).toBe("pending");
      expect(mockSportTypeService.getSportTypeById).not.toHaveBeenCalled();
    });

    it("should handle fetch error", async () => {
      const error = new Error("Sport type not found");
      mockSportTypeService.getSportTypeById.mockRejectedValue(error);

      const { result } = renderHook(() => useGetSportTypeById(sportTypeId), {
        wrapper: TestQueryWrapper,
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });

  describe("useGetSportTypesByMultipleIds", () => {
    const sportTypeIds = ["sport1", "sport2"];

    it("should fetch multiple sport types successfully", async () => {
      const expectedSportTypes = [mockSportTypes[0], mockSportTypes[1]];
      mockSportTypeService.getSportTypeById
        .mockResolvedValueOnce(mockSportTypes[0])
        .mockResolvedValueOnce(mockSportTypes[1]);

      const { result } = renderHook(
        () => useGetSportTypesByMultipleIds(sportTypeIds),
        {
          wrapper: TestQueryWrapper,
        }
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.sportTypes).toEqual(expectedSportTypes);
      expect(result.current.isError).toBe(false);
      expect(mockSportTypeService.getSportTypeById).toHaveBeenCalledTimes(2);
    });

    it("should handle empty ids array", () => {
      const { result } = renderHook(() => useGetSportTypesByMultipleIds([]), {
        wrapper: TestQueryWrapper,
      });

      expect(result.current.sportTypes).toEqual([]);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isError).toBe(false);
      expect(mockSportTypeService.getSportTypeById).not.toHaveBeenCalled();
    });

    it("should handle partial errors", async () => {
      const error = new Error("Sport type not found");
      mockSportTypeService.getSportTypeById
        .mockResolvedValueOnce(mockSportTypes[0])
        .mockRejectedValueOnce(error);

      const { result } = renderHook(
        () => useGetSportTypesByMultipleIds(sportTypeIds),
        {
          wrapper: TestQueryWrapper,
        }
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.sportTypes).toEqual([mockSportTypes[0]]);
      expect(result.current.isError).toBe(true);
      expect(result.current.errors).toContain(error);
    });

    it("should not fetch when disabled", () => {
      const { result } = renderHook(
        () => useGetSportTypesByMultipleIds(sportTypeIds, false),
        {
          wrapper: TestQueryWrapper,
        }
      );

      expect(result.current.isLoading).toBe(false);
      expect(mockSportTypeService.getSportTypeById).not.toHaveBeenCalled();
    });
  });

  describe("useCreateSportType", () => {
    it("should create sport type successfully", async () => {
      const newSportType = {
        sportName: "New Sport",
        description: "New sport description",
      };
      const createdSportType = {
        _id: "sport4",
        ...newSportType,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockSportTypeService.createSportType.mockResolvedValue(createdSportType);

      const { result } = renderHook(() => useCreateSportType(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate(newSportType);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockSportTypeService.createSportType).toHaveBeenCalledWith(
        newSportType
      );
      expect(result.current.data).toEqual(createdSportType);
    });

    it("should handle create error", async () => {
      const error = new Error("Failed to create sport type");
      mockSportTypeService.createSportType.mockRejectedValue(error);

      const { result } = renderHook(() => useCreateSportType(), {
        wrapper: TestQueryWrapper,
      });

      const newSportType = {
        sportName: "New Sport",
        description: "New sport description",
      };

      result.current.mutate(newSportType);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });

  describe("useUpdateSportType", () => {
    it("should update sport type successfully", async () => {
      const updateData = { sportName: "Updated Football" };
      const updatedSportType = { ...mockSportTypes[0], ...updateData };

      mockSportTypeService.updateSportType.mockResolvedValue(updatedSportType);

      const { result } = renderHook(() => useUpdateSportType(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate({ id: "sport1", sportType: updateData });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockSportTypeService.updateSportType).toHaveBeenCalledWith(
        "sport1",
        updateData
      );
      expect(result.current.data).toEqual(updatedSportType);
    });

    it("should handle update error", async () => {
      const error = new Error("Failed to update sport type");
      mockSportTypeService.updateSportType.mockRejectedValue(error);

      const { result } = renderHook(() => useUpdateSportType(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate({
        id: "sport1",
        sportType: { sportName: "Updated" },
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });

  describe("useDeleteSportType", () => {
    it("should delete sport type successfully", async () => {
      const deleteResponse = {
        success: true,
        message: "Sport type deleted successfully",
      };
      mockSportTypeService.deleteSportType.mockResolvedValue(deleteResponse);

      const { result } = renderHook(() => useDeleteSportType(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate("sport1");

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockSportTypeService.deleteSportType).toHaveBeenCalledWith(
        "sport1"
      );
      expect(result.current.data).toEqual(deleteResponse);
    });

    it("should handle delete error", async () => {
      const error = new Error("Failed to delete sport type");
      mockSportTypeService.deleteSportType.mockRejectedValue(error);

      const { result } = renderHook(() => useDeleteSportType(), {
        wrapper: TestQueryWrapper,
      });

      result.current.mutate("sport1");

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });
});
