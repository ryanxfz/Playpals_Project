import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/services/AuthProvider";

// Create a fresh query client for each test
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
        gcTime: 0, // Changed from cacheTime to gcTime
      },
      mutations: {
        retry: false,
      },
    },
  });

// Wrapper component that provides all necessary context
export const TestWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const queryClient = React.useMemo(() => createTestQueryClient(), []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>{children}</AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};
