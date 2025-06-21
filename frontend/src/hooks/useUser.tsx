import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi, AuthError } from "@/services/auth.service";
import { userService } from "@/services/user.service";
import type { IUser } from "@/services/user.service";
import { useAuth } from "@/hooks/useAuth";
const USER_KEY = "User";

export const useCurrentUser = (token?: string) => {
  const auth = useAuth();

  return useQuery({
    queryKey: ["user", "current"],
    queryFn: async () => {
      try {
        return await authApi.getCurrentUser(token!);
      } catch (error) {
        if (error instanceof AuthError) {
          auth.logout();
        }
        throw error;
      }
    },
    enabled: !!token,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      if (error instanceof AuthError) return false;
      return failureCount < 3;
    },
  });
};

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, user }: { id: string; user: Partial<IUser> }) =>
      userService.updateUser(id, user),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [USER_KEY] });
      queryClient.invalidateQueries({ queryKey: [USER_KEY, variables.id] });
    },
  });
}
