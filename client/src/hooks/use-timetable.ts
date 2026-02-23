import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useTimetable() {
  const { data: timetable, isLoading } = useQuery({
    queryKey: [api.data.timetable.path],
    queryFn: async () => {
      const res = await fetch(api.data.timetable.path);
      if (!res.ok) throw new Error("Failed to fetch timetable");
      return await res.json();
    },
  });

  return {
    timetable,
    isLoading,
  };
}
