import {
  useQuery,
  useMutation,
  useQueryClient,
  useQueries,
} from "@tanstack/react-query";
import { sportTypeService } from "../services/sporttype.service";
import type { ISportType } from "../services/sporttype.service";
const SPORT_TYPES_KEY = "sportTypes";

export function useGetAllSportTypes() {
  return useQuery({
    queryKey: [SPORT_TYPES_KEY],
    queryFn: sportTypeService.getAllSportTypes,
  });
}

export function useGetSportTypeById(id?: string) {
  return useQuery({
    queryKey: [SPORT_TYPES_KEY, id],
    queryFn: () => sportTypeService.getSportTypeById(id!),
    // Only fetch if we have an ID
    enabled: !!id,
  });
}

export function useGetSportTypesByMultipleIds(
  sportTypeIds: string[] = [],
  enabled = true
) {
  const sportTypeQueries = useQueries({
    queries: sportTypeIds.map((id) => ({
      queryKey: [SPORT_TYPES_KEY, id],
      queryFn: () => sportTypeService.getSportTypeById(id),
      enabled: !!id && enabled,
    })),
  });

  // Check if any queries are still loading
  const isLoading = sportTypeQueries.some((query) => query.isLoading);

  // Extract successful query results
  const sportTypes = sportTypeQueries
    .filter((query) => query.isSuccess && query.data)
    .map((query) => query.data as ISportType);

  // Check if any queries have errors
  const errors = sportTypeQueries
    .filter((query) => query.isError)
    .map((query) => query.error);

  const isError = errors.length > 0;

  return {
    sportTypes,
    isLoading,
    isError,
    errors,
  };
}

export function useCreateSportType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      newSportType: Omit<ISportType, "_id" | "createdAt" | "updatedAt">
    ) => sportTypeService.createSportType(newSportType),
    onSuccess: () => {
      // Invalidate and refetch the sport types list
      queryClient.invalidateQueries({ queryKey: [SPORT_TYPES_KEY] });
    },
  });
}

export function useUpdateSportType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      sportType,
    }: {
      id: string;
      sportType: Partial<ISportType>;
    }) => sportTypeService.updateSportType(id, sportType),
    onSuccess: (_, variables) => {
      // Invalidate and refetch both the list and the individual item
      queryClient.invalidateQueries({ queryKey: [SPORT_TYPES_KEY] });
      queryClient.invalidateQueries({
        queryKey: [SPORT_TYPES_KEY, variables.id],
      });
    },
  });
}

export function useDeleteSportType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => sportTypeService.deleteSportType(id),
    onSuccess: () => {
      // Invalidate and refetch the sport types list
      queryClient.invalidateQueries({ queryKey: [SPORT_TYPES_KEY] });
    },
  });
}

export function useGetSportTypesByIds(ids?: string[]) {
  const { data: allSportTypes, isLoading, error } = useGetAllSportTypes();

  // Filter sport types by IDs if both are available
  const filteredSportTypes =
    !ids || !allSportTypes
      ? []
      : allSportTypes.filter((sport) => ids.includes(sport._id!));

  return {
    sportTypes: filteredSportTypes,
    isLoading,
    error,
  };
}
