import { useMutation } from "@tanstack/react-query";
import { authApi, type LoginRequest } from "@/api/auth.api";

export const useLogin = () => {
  return useMutation({
    mutationFn: (credentials: LoginRequest) => authApi.login(credentials),
  });
};
