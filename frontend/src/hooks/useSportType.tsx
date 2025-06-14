import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sportTypeService } from '../services/sporttype.service';
import type { ISportType } from '../services/sporttype.service';
// Query key constants
const SPORT_TYPES_KEY = 'sportTypes';

/**
 * Hook to fetch all sport types
 */
export function useGetAllSportTypes() {
  return useQuery({
    queryKey: [SPORT_TYPES_KEY],
    queryFn: sportTypeService.getAllSportTypes,
  });
}

/**
 * Hook to fetch a single sport type by ID
 */
export function useGetSportTypeById(id?: string) {
  return useQuery({
    queryKey: [SPORT_TYPES_KEY, id],
    queryFn: () => sportTypeService.getSportTypeById(id!),
    // Only fetch if we have an ID
    enabled: !!id,
  });
}

/**
 * Hook to create a new sport type
 */
export function useCreateSportType() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (newSportType: Omit<ISportType, "_id" | "createdAt" | "updatedAt">) => 
      sportTypeService.createSportType(newSportType),
    onSuccess: () => {
      // Invalidate and refetch the sport types list
      queryClient.invalidateQueries({ queryKey: [SPORT_TYPES_KEY] });
    },
  });
}

/**
 * Hook to update an existing sport type
 */
export function useUpdateSportType() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, sportType }: { id: string; sportType: Partial<ISportType> }) =>
      sportTypeService.updateSportType(id, sportType),
    onSuccess: (_, variables) => {
      // Invalidate and refetch both the list and the individual item
      queryClient.invalidateQueries({ queryKey: [SPORT_TYPES_KEY] });
      queryClient.invalidateQueries({ queryKey: [SPORT_TYPES_KEY, variables.id] });
    },
  });
}

/**
 * Hook to delete a sport type
 */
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

/**
 * Hook to get sport types by an array of IDs
 */
export function useGetSportTypesByIds(ids?: string[]) {
  const { data: allSportTypes, isLoading, error } = useGetAllSportTypes();

  // Filter sport types by IDs if both are available
  const filteredSportTypes = !ids || !allSportTypes 
    ? [] 
    : allSportTypes.filter(sport => ids.includes(sport._id!));
  
  return { 
    sportTypes: filteredSportTypes, 
    isLoading, 
    error 
  };
}