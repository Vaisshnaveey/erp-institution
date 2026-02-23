import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useState } from "react";
import { useFacultyData } from "@/hooks/use-faculty-data";
import { useMarks } from "@/hooks/use-marks";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Marks() {
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [marksData, setMarksData] = useState<Record<number, { internal: number, assignment: number }>>({});
  
  const { classes, subjects, getStudentsByClass } = useFacultyData();
  const { saveMarks, isSaving } = useMarks();
  const { toast } = useToast();

  const { data: students, isLoading: isLoadingStudents } = getStudentsByClass(
    selectedClassId ? parseInt(selectedClassId) : null
  );

  const handleMarkChange = (studentId: number, field: 'internal' | 'assignment', value: string) => {
    const numValue = parseInt(value) || 0;
    setMarksData(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: numValue
      }
    }));
  };

  const handleSave = () => {
    if (!selectedSubjectId || !students) return;

    const records = students.map((student: any) => ({
      studentId: student.id,
      internalMarks: marksData[student.id]?.internal,
      assignmentMarks: marksData[student.id]?.assignment
    }));

    saveMarks({
      subjectId: parseInt(selectedSubjectId),
      records
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Marks Management</h1>
            <p className="text-muted-foreground mt-2">Enter internal and assignment marks.</p>
          </div>
          <Button 
            size="lg" 
            onClick={handleSave} 
            disabled={isSaving || !students?.length || !selectedSubjectId}
            className="shadow-lg shadow-primary/20"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save Changes
          </Button>
        </div>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle>Select Class & Subject</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Class</label>
                <Select onValueChange={setSelectedClassId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes?.map((c: any) => (
                      <SelectItem key={c.id} value={c.id.toString()}>
                        {c.className} - {c.department}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Select onValueChange={setSelectedSubjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects?.map((s: any) => (
                      <SelectItem key={s.id} value={s.id.toString()}>
                        {s.subjectName} ({s.subjectCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {students && (
          <Card className="border-none shadow-md overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50 dark:bg-slate-900">
                <TableRow>
                  <TableHead className="w-[300px]">Student Details</TableHead>
                  <TableHead>Internal Marks (25)</TableHead>
                  <TableHead>Assignment Marks (10)</TableHead>
                  <TableHead className="text-right">Total (35)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student: any) => {
                  const internal = marksData[student.id]?.internal || 0;
                  const assignment = marksData[student.id]?.assignment || 0;
                  const total = internal + assignment;
                  
                  return (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{student.studentName}</p>
                          <p className="text-xs text-muted-foreground">{student.registerNumber}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          max={25}
                          className="w-24"
                          placeholder="0"
                          onChange={(e) => handleMarkChange(student.id, 'internal', e.target.value)}
                        />
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          max={10}
                          className="w-24"
                          placeholder="0"
                          onChange={(e) => handleMarkChange(student.id, 'assignment', e.target.value)}
                        />
                      </TableCell>
                      <TableCell className="text-right font-bold text-lg">
                        {total}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
