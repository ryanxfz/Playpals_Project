import { useMutation } from "@tanstack/react-query";
import { authApi, type RegisterRequest } from "@/services/auth.service";

export const useRegister = () => {
  return useMutation({
    mutationFn: (userData: RegisterRequest) => authApi.register(userData),
  });
};
