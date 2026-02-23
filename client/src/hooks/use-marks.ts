import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type SaveMarksRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useMarks() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const saveMarksMutation = useMutation({
    mutationFn: async (data: SaveMarksRequest) => {
      const res = await fetch(api.marks.save.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to save marks");
      }
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.marks.listBySubject.path, variables.subjectId] 
      });
      toast({
        title: "Success",
        description: "Marks saved successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const getMarksBySubject = (subjectId: number | null) => {
    return useQuery({
      queryKey: [api.marks.listBySubject.path, subjectId],
      queryFn: async () => {
        if (!subjectId) return [];
        const url = buildUrl(api.marks.listBySubject.path, { subjectId });
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch marks");
        return await res.json();
      },
      enabled: !!subjectId,
    });
  };

  return {
    saveMarks: saveMarksMutation.mutate,
    isSaving: saveMarksMutation.isPending,
    getMarksBySubject,
  };
}
