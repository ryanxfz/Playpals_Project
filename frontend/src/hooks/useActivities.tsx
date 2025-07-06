import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type IActivity, activityService } from "@/services/activity.service";
import { type IVenue, venueService } from "@/services/venue.service";
import {
  type IUserActivity,
  userActivityService,
} from "@/services/useractivity.service";
import { sportTypeService } from "@/services/sporttype.service";
import { useGetJoinedActivities } from "./useUserActivity";
import { useGetAllUserActivities } from "./useUserActivity";

export const QUERY_KEYS = {
  sportTypes: ["sportTypes"],
  venues: ["venues"],
  activities: ["activities"],
  userActivities: ["userActivities"],
  currentUser: ["currentUser"],
} as const;

export const useSportTypes = () => {
  return useQuery({
    queryKey: QUERY_KEYS.sportTypes,
    queryFn: () => sportTypeService.getAllSportTypes(),
    staleTime: 30 * 60 * 1000,
  });
};

export const useActivities = () => {
  return useQuery({
    queryKey: QUERY_KEYS.activities,
    queryFn: () => activityService.getAllActivities(),
    staleTime: 5 * 60 * 1000,
  });
};

export const useActivitiesByHost = (hostId?: string) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.activities, "host", hostId],
    queryFn: () => activityService.getActivitiesByHost(hostId!),
    enabled: !!hostId,
    staleTime: 5 * 60 * 1000,
  });
};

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

export const useCreateActivity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      activity: Omit<IActivity, "_id" | "createdAt" | "updatedAt">
    ) => activityService.createActivity(activity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.activities });
    },
    onError: (error) => {
      console.error("Error creating activity:", error);
    },
  });
};

export const useJoinActivity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      userActivityData: Omit<
        IUserActivity,
        "_id" | "createdAt" | "updatedAt" | "joinedAt"
      >
    ) => userActivityService.joinActivity(userActivityData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userActivities });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.activities });
    },
    onError: (error) => {
      console.error("Error joining activity:", error);
    },
  });
};

/* For find games: returns all activities where the user is not the host, the user hasn't join the activity,
  the activity is still upcoming, and the amount of joined players is less than maxPlayers
*/
export const useFindActivity = (userId?: string) => {
  const queryClient = useQueryClient();
  const { data: allActivities = [] } = useActivities();
  const { data: joinedActivities = [] } = useGetJoinedActivities(userId);
  const { data: hostedActivities = [] } = useActivitiesByHost(userId);
  const { data: allUserActivities = [] } = useGetAllUserActivities();

  const joinedActivityIds = joinedActivities.map((userActivity) =>
    typeof userActivity.activityId === "object"
      ? userActivity.activityId._id
      : userActivity.activityId
  );
  const hostedActivityIds = hostedActivities.map((activity) => activity._id);

  // Create a map of activity IDs to their joined player counts
  const playerCountMap = new Map<string, number>();
  allActivities.forEach((activity) => {
    if (activity._id) {
      const joinedUsers = allUserActivities.filter(
        (userActivity) => userActivity.activityId === activity._id
      );
      playerCountMap.set(activity._id, joinedUsers.length);
    }
  });

  const now = new Date();

  const availableActivities = allActivities.filter((activity) => {
    if (!activity._id) return false;

    const activityDate = new Date(activity.date);
    const isUpcoming = activityDate > now && activity.status === "upcoming";
    const isNotJoined = !joinedActivityIds.includes(activity._id);
    const isNotHosted = !hostedActivityIds.includes(activity._id);

    // Check if the activity still has available slots
    const playerCount = playerCountMap.get(activity._id) || 0;
    const hasAvailableSlots = playerCount < activity.maxPlayers;

    return isUpcoming && isNotJoined && isNotHosted && hasAvailableSlots;
  });

  // Add player count to each activity
  const activitiesWithPlayerCount = availableActivities.map((activity) => ({
    ...activity,
    playerCount: playerCountMap.get(activity._id!) || 0,
  }));

  activitiesWithPlayerCount.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return {
    data: activitiesWithPlayerCount,
    isLoading: false,
    refetch: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.activities });
      queryClient.invalidateQueries({ queryKey: ["userActivities"] });
      queryClient.invalidateQueries({
        queryKey: ["userActivities", "user", userId],
      });
    },
  };
};

export const useCreateGame = () => {
  const queryClient = useQueryClient();
  const createVenueMutation = useCreateVenue();
  const createActivityMutation = useCreateActivity();
  const joinActivityMutation = useJoinActivity();
  return useMutation({
    mutationFn: async (gameData: {
      venue: {
        name: string;
        address: string;
        location: {
          latitude: number;
          longitude: number;
        };
      };
      activity: {
        title: string;
        description: string;
        date: Date;
        sportType: string;
        maxPlayers: number;
        hostId: string;
        status: "upcoming" | "completed" | "cancelled";
      };
      userId: string;
    }) => {
      const venue = await createVenueMutation.mutateAsync(gameData.venue);

      const activity = await createActivityMutation.mutateAsync({
        ...gameData.activity,
        venue: venue._id!,
      });

      await joinActivityMutation.mutateAsync({
        userId: gameData.userId,
        activityId: activity._id!,
        //status: "Joined",
      });

      return { venue, activity };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.venues });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.activities });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userActivities });
    },
    onError: (error) => {
      console.error("Error creating game:", error);
    },
  });
};

export const useDeleteActivity = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (activityId: string) => 
      activityService.deleteActivity(activityId),
    onSuccess: () => {
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.activities });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userActivities });
    },
    onError: (error) => {
      console.error("Error deleting activity:", error);
    },
  });
};

export const useUpdateActivity = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ 
      id, 
      activity 
    }: { 
      id: string; 
      activity: Partial<IActivity> 
    }) => activityService.updateActivity(id, activity),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.activities });
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.activities, "host"] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userActivities });
      
      if (variables.id) {
        queryClient.invalidateQueries({ 
          queryKey: [...QUERY_KEYS.activities, variables.id] 
        });
      }
    },
    onError: (error) => {
      console.error("Error updating activity:", error);
    },
  });
};