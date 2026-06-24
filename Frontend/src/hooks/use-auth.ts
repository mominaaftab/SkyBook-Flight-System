import { useEffect } from "react";
import { useLocation } from "wouter";
import { useGetMe, useLogout, getGetMeQueryKey } from "@/api-client";
import { useQueryClient } from "@tanstack/react-query";

export function useAuth() {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const { data: user, isLoading, error } = useGetMe({
    query: {
      retry: false,
    }
  });

  const logoutMutation = useLogout({
    mutation: {
      onSuccess: () => {
        localStorage.removeItem("skybook_token");
        queryClient.setQueryData(getGetMeQueryKey(), null);
        setLocation("/");
      },
    },
  });

  return {
    user,
    isLoading,
    isError: !!error,
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
  };
}
