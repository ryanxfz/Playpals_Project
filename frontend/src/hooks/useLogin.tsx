import { useMutation } from "@tanstack/react-query";
import { authApi, type LoginRequest } from "@/services/auth.service";

export const useLogin = () => {
  return useMutation({
    mutationFn: (credentials: LoginRequest) => authApi.login(credentials),
  });
};
