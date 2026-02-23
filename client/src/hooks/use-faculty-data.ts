import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useFacultyData() {
  const { data: subjects, isLoading: isLoadingSubjects } = useQuery({
    queryKey: [api.data.subjects.path],
    queryFn: async () => {
      const res = await fetch(api.data.subjects.path);
      if (!res.ok) throw new Error("Failed to fetch subjects");
      return await res.json();
    },
  });

  const { data: classes, isLoading: isLoadingClasses } = useQuery({
    queryKey: [api.data.classes.path],
    queryFn: async () => {
      const res = await fetch(api.data.classes.path);
      if (!res.ok) throw new Error("Failed to fetch classes");
      return await res.json();
    },
  });

  const getStudentsByClass = (classId: number | null) => {
    return useQuery({
      queryKey: [api.data.students.path, classId],
      queryFn: async () => {
        if (!classId) return [];
        const url = buildUrl(api.data.students.path, { classId });
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch students");
        return await res.json();
      },
      enabled: !!classId,
    });
  };

  return {
    subjects,
    classes,
    isLoading: isLoadingSubjects || isLoadingClasses,
    getStudentsByClass,
  };
}
