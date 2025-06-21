import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/services/auth.service";
import { userService } from "@/services/user.service";
import type { IUser } from "@/services/user.service";
const USER_KEY = 'User';


export const useCurrentUser = (token?: string) => {
  return useQuery({
    queryKey: ["user", "current"],
    queryFn: () => authApi.getCurrentUser(token!),
    enabled: !!token,
    staleTime: 5 * 60 * 1000,
  });
};

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({id, user} : {id: string; user: Partial<IUser> }) =>
      userService.updateUser(id, user),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [USER_KEY] });
      queryClient.invalidateQueries({ queryKey: [USER_KEY, variables.id] });

    },
  });
}