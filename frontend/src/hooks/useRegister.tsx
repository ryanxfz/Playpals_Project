import { useMutation } from "@tanstack/react-query";
import { authApi, type RegisterRequest } from "@/api/auth.api";

export const useRegister = () => {
  return useMutation({
    mutationFn: (userData: RegisterRequest) => authApi.register(userData),
  });
};
