import { useQuery } from "@tanstack/react-query";
import { authApi } from "@/services/auth.service";

export const useCurrentUser = (token?: string) => {
  return useQuery({
    queryKey: ["user", "current"],
    queryFn: () => authApi.getCurrentUser(token!),
    enabled: !!token,
    staleTime: 5 * 60 * 1000,
  });
};
