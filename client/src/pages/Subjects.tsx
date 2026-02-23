import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { BookOpen, Users, FileText, Upload, BarChart3, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function Subjects() {
  const { toast } = useToast();
  const { data: subjects = [], isLoading } = useQuery({
    queryKey: [api.data.subjects.path],
    queryFn: async () => {
      const res = await fetch(api.data.subjects.path);
      if (!res.ok) throw new Error("Failed to fetch subjects");
      return await res.json();
    },
  });

  const uploadMaterialMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.data.uploadMaterial.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Upload failed");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Material uploaded successfully" });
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
          <h1 className="text-3xl font-bold font-display">Subjects Handled</h1>
          <p className="text-muted-foreground">Manage your assigned subjects, materials, and assignments.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Assigned Subjects</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Subject Name</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subjects?.map((subject: any) => (
                  <TableRow key={subject.id}>
                    <TableCell className="font-medium">{subject.subjectCode}</TableCell>
                    <TableCell>{subject.subjectName}</TableCell>
                    <TableCell>{subject.className}</TableCell>
                    <TableCell>{subject.subjectType}</TableCell>
                    <TableCell>{subject.semester}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Upload className="w-4 h-4 mr-2" />
                            Upload
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Upload Materials for {subject.subjectName}</DialogTitle>
                          </DialogHeader>
                          <form className="space-y-4" onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            uploadMaterialMutation.mutate({
                              subjectId: subject.id,
                              title: formData.get("title"),
                              fileUrl: formData.get("fileUrl"),
                            });
                          }}>
                            <div className="space-y-2">
                              <Label htmlFor="title">Material Title</Label>
                              <Input id="title" name="title" required />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="fileUrl">File URL</Label>
                              <Input id="fileUrl" name="fileUrl" placeholder="https://..." required />
                            </div>
                            <Button type="submit" className="w-full" disabled={uploadMaterialMutation.isPending}>
                              {uploadMaterialMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              Upload Material
                            </Button>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
