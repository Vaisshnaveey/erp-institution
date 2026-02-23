import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { School, Users, BarChart3, Megaphone, Loader2 } from "lucide-react";

export default function Classes() {
  const { data: classes = [], isLoading } = useQuery({
    queryKey: [api.data.classes.path],
    queryFn: async () => {
      const res = await fetch(api.data.classes.path);
      if (!res.ok) throw new Error("Failed to fetch classes");
      return await res.json();
    },
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-display">Classes Assigned</h1>
          <p className="text-muted-foreground">Monitor your assigned classes and student performance.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes?.map((cls: any) => (
            <Card key={cls.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <CardHeader className="bg-primary/5 pb-4">
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm text-primary">
                    <School className="w-6 h-6" />
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-primary uppercase tracking-wider">{cls.academicYear}</p>
                    <p className="text-2xl font-bold">{cls.className}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground font-medium uppercase">Semester</p>
                    <p className="font-semibold">{cls.semester}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground font-medium uppercase">Section</p>
                    <p className="font-semibold">{cls.section}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground font-medium uppercase">Students</p>
                    <p className="font-semibold flex items-center gap-1">
                      <Users className="w-3 h-3 text-muted-foreground" />
                      {cls.studentCount}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground font-medium uppercase">Advisor</p>
                    <p className="font-semibold">{cls.classAdvisorId ? "Yes" : "No"}</p>
                  </div>
                </div>

                <div className="pt-4 grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" className="w-full">
                    <Users className="w-4 h-4 mr-2" />
                    Students
                  </Button>
                  <Button variant="outline" size="sm" className="w-full">
                    <Megaphone className="w-4 h-4 mr-2" />
                    Announce
                  </Button>
                  <Button variant="outline" size="sm" className="w-full col-span-2">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View Analytics
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
