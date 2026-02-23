import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type MarkAttendanceRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useAttendance() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const markAttendanceMutation = useMutation({
    mutationFn: async (data: MarkAttendanceRequest) => {
      const res = await fetch(api.attendance.mark.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to mark attendance");
      }
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Attendance marked successfully",
      });
      // Invalidate relevant queries if we had any for fetching attendance history
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const checkCalendar = (date: string) => {
    return useQuery({
      queryKey: [api.attendance.checkCalendar.path, date],
      queryFn: async () => {
        const url = `${api.attendance.checkCalendar.path}?date=${date}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to check calendar");
        return await res.json();
      },
      enabled: !!date,
    });
  };

  return {
    markAttendance: markAttendanceMutation.mutate,
    isMarking: markAttendanceMutation.isPending,
    checkCalendar,
  };
}
