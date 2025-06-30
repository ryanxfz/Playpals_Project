import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type IVenue, venueService } from "@/services/venue.service";

export const QUERY_KEYS = {
  venues: ["venues"],
} as const;

/**
 * Hook to fetch all venues
 */
export const useVenues = () => {
  return useQuery({
    queryKey: QUERY_KEYS.venues,
    queryFn: () => venueService.getAllVenues(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Hook to fetch a venue by ID
 */
export const useVenueById = (id?: string) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.venues, id],
    queryFn: () => venueService.getVenueById(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Hook to search venues by name
 */
export const useSearchVenuesByName = (name: string) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.venues, "search", "name", name],
    queryFn: () => venueService.searchVenuesByName(name),
    enabled: !!name,
    staleTime: 1 * 60 * 1000, // 1 minute for search results
  });
};

/**
 * Hook to search venues by address
 */
export const useSearchVenuesByAddress = (address: string) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.venues, "search", "address", address],
    queryFn: () => venueService.searchVenuesByAddress(address),
    enabled: !!address,
    staleTime: 1 * 60 * 1000,
  });
};

/**
 * Hook to create a venue
 */
export const useCreateVenue = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (venue: Omit<IVenue, "_id" | "createdAt" | "updatedAt">) =>
      venueService.createVenue(venue),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.venues });
    },
    onError: (error) => {
      console.error("Error creating venue:", error);
    },
  });
};

/**
 * Hook to update a venue
 */
export const useUpdateVenue = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ 
      id, 
      venue 
    }: { 
      id: string; 
      venue: Partial<IVenue> 
    }) => venueService.updateVenue(id, venue),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.venues, variables.id] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.venues });
    },
    onError: (error) => {
      console.error("Error updating venue:", error);
    },
  });
};

/**
 * Hook to delete a venue
 */
export const useDeleteVenue = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => venueService.deleteVenue(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.venues, variables] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.venues });
    },
    onError: (error) => {
      console.error("Error deleting venue:", error);
    },
  });
};