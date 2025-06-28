import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type IActivity, activityService } from "@/services/activity.service";
import { type IVenue, venueService } from "@/services/venue.service";
import {
  type IUserActivity,
  userActivityService,
} from "@/services/useractivity.service";
import { sportTypeService } from "@/services/sporttype.service";
import { useGetJoinedActivities } from "./useUserActivity";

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

export const useActivitiesByHost = (hostId: string) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.activities, "host", hostId],
    queryFn: () => activityService.getActivitiesByHost(hostId),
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
      userActivityData: Omit<IUserActivity, "_id" | "createdAt" | "updatedAt">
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

export const useFindActivity = (userId?: string) => {
  const queryClient = useQueryClient();
  const { data: allActivities = [] } = useActivities();
  const { data: joinedActivities = [] } = useGetJoinedActivities();
  const { data: hostedActivities = [] } = useActivitiesByHost(userId || "");

  const joinedActivityIds = joinedActivities.map(userActivity => userActivity._id);

  const hostedActivityIds = hostedActivities.map(activity => activity._id);

  const now = new Date();

  const availableActivities = allActivities.filter(activity => {
    const activityDate = new Date(activity.date);
    const isUpcoming = activityDate > now && activity.status === "upcoming";
    const isNotJoined = !joinedActivityIds.includes(activity._id);
    const isNotHosted = !hostedActivityIds.includes(activity._id);
    
    return isUpcoming && isNotJoined && isNotHosted;
  });

  availableActivities.sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

    return {
    data: availableActivities,
    isLoading: false,
    refetch: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.activities });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.userActivities });
    }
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
