import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type LoginRequest, type Faculty } from "@shared/routes";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export function useAuth() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // GET CURRENT USER
  const { data: user, isLoading, error } = useQuery<Faculty | null>({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      const res = await fetch(api.auth.me.path, {
        credentials: "include",   // ✅ CRITICAL FIX
      });

      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch user");

      return await res.json();
    },
    retry: false,
  });

  // LOGIN
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const res = await fetch(api.auth.login.path, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",   // ✅ CRITICAL FIX
        body: JSON.stringify(credentials),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Login failed");
      }

      return await res.json();
    },

    onSuccess: (user: Faculty) => {
      queryClient.setQueryData([api.auth.me.path], user);

      toast({
        title: "Welcome back",
        description: `Logged in as ${user.name}`,
      });

      setLocation("/faculty/dashboard");
    },

    onError: (error: Error) => {
      toast({
        title: "Login Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // LOGOUT
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await fetch(api.auth.logout.path, {
        method: "POST",
        credentials: "include",   // ✅ CRITICAL FIX
      });
    },

    onSuccess: () => {
      queryClient.setQueryData([api.auth.me.path], null);
      setLocation("/faculty/login");
    },
  });

  return {
    user,
    isLoading,
    error,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    logout: logoutMutation.mutate,
  };
}
