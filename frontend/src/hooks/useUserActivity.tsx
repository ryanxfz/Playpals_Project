import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { IPopulatedUserActivity } from "../services/useractivity.service";
import { userActivityService } from "../services/useractivity.service";
import type { IUserActivity } from "../services/useractivity.service";

const USER_ACTIVITY_KEY = "userActivities";

export function useGetAllUserActivities() {
  return useQuery({
    queryKey: [USER_ACTIVITY_KEY],
    queryFn: userActivityService.getAllUserActivities,
  });
}

export function useGetJoinedActivities(userId?: string, enabled = true) {
  return useQuery<IPopulatedUserActivity[]>({
    queryKey: [USER_ACTIVITY_KEY, "user", userId],
    queryFn: () => userActivityService.getJoinedActivities(userId as string),
    enabled: !!userId && enabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useGetJoinedUsers(activityId?: string, enabled = true) {
  return useQuery<IPopulatedUserActivity[]>({
    queryKey: [USER_ACTIVITY_KEY, "activity", activityId],
    queryFn: () => userActivityService.getJoinedUsers(activityId as string),
    enabled: !!activityId && enabled,
  });
}

export function useJoinActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      userActivity: Omit<
        IUserActivity,
        "_id" | "createdAt" | "updatedAt" | "joinedAt"
      >
    ) => userActivityService.joinActivity(userActivity),
    onSuccess: (data) => {
      // Invalidate related queries to trigger refetches
      queryClient.invalidateQueries({ queryKey: [USER_ACTIVITY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [USER_ACTIVITY_KEY, "user", data.userId],
      });
      queryClient.invalidateQueries({
        queryKey: [USER_ACTIVITY_KEY, "activity", data.activityId],
      });
    },
  });
}

export function useLeaveActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      activityId,
    }: {
      userId: string;
      activityId: string;
    }) => userActivityService.leaveActivity(userId, activityId),
    onSuccess: (_data, variables) => {
      // Invalidate related queries to trigger refetches
      queryClient.invalidateQueries({ queryKey: [USER_ACTIVITY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [USER_ACTIVITY_KEY, "user", variables.userId],
      });
      queryClient.invalidateQueries({
        queryKey: [USER_ACTIVITY_KEY, "activity", variables.activityId],
      });
    },
  });
}

export function useCheckUserJoinedActivity(
  userId?: string,
  activityId?: string,
  enabled = true
) {
  const { data: joinedActivities, isLoading } = useGetJoinedActivities(
    userId,
    !!userId && !!activityId && enabled
  );

  // Check if the user has joined this specific activity
  const hasJoined =
    !isLoading &&
    joinedActivities?.some((activity: IPopulatedUserActivity) =>
      typeof activity.activityId === "object"
        ? activity.activityId._id === activityId
        : activity.activityId === activityId
    );

  // Find the specific joining record if it exists
  const joiningRecord = joinedActivities?.find((activity: IPopulatedUserActivity) =>
    typeof activity.activityId === "object"
      ? activity.activityId._id === activityId
      : activity.activityId === activityId
  );

  return {
    hasJoined,
    joiningRecord,
    isLoading,
  };
}

export function useJoinedUsersCount(activityId?: string, enabled = true) {
  const { data: joinedUsers, isLoading } = useGetJoinedUsers(
    activityId,
    enabled
  );

  return {
    count: joinedUsers?.length || 0,
    isLoading,
  };
}
