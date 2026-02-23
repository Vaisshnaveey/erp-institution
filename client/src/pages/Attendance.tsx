import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useFacultyData } from "@/hooks/use-faculty-data";
import { useAttendance } from "@/hooks/use-attendance";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calendar, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

const attendanceFormSchema = z.object({
  classId: z.string().min(1, "Select a class"),
  subjectId: z.string().min(1, "Select a subject"),
  date: z.string().min(1, "Select a date"),
  attendanceType: z.enum(['NORMAL', 'HONORS', 'MINORS', 'OPEN_ELECTIVE']),
});

type AttendanceFormValues = z.infer<typeof attendanceFormSchema>;

export default function Attendance() {
  const [activeTab, setActiveTab] = useState("NORMAL");
  const { classes, subjects, getStudentsByClass } = useFacultyData();
  const { markAttendance, isMarking, checkCalendar } = useAttendance();
  
  const form = useForm<AttendanceFormValues>({
    resolver: zodResolver(attendanceFormSchema),
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      attendanceType: "NORMAL"
    }
  });

  const selectedClassId = form.watch("classId");
  const selectedDate = form.watch("date");
  
  const { data: students, isLoading: isLoadingStudents } = getStudentsByClass(
    selectedClassId ? parseInt(selectedClassId) : null
  );

  const { data: calendarStatus, isLoading: isCheckingCalendar } = checkCalendar(selectedDate);
  
  // Local state for attendance checkboxes
  const [attendanceState, setAttendanceState] = useState<Record<number, boolean>>({});

  const isAttendanceDisabled = 
    calendarStatus?.isWorkingDay === false || 
    (calendarStatus?.holidayFor === "SENIORS" && activeTab === "SENIORS"); // Simplified logic example

  const handleSubmit = (data: AttendanceFormValues) => {
    if (!students) return;
    
    const records = students.map((student: any) => ({
      studentId: student.id,
      status: (attendanceState[student.id] ?? true) ? 'present' : 'absent'
    }));

    markAttendance({
      classId: parseInt(data.classId),
      subjectId: parseInt(data.subjectId),
      date: data.date,
      attendanceType: activeTab as any,
      records: records as any
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Attendance Management</h1>
          <p className="text-muted-foreground mt-2">Mark and manage student attendance.</p>
        </div>

        {/* Calendar Status Alert */}
        {selectedDate && !isCheckingCalendar && calendarStatus && (
          <Alert variant={calendarStatus.isWorkingDay ? "default" : "destructive"} className="mb-6">
            {calendarStatus.isWorkingDay ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <AlertTitle>{calendarStatus.isWorkingDay ? "Working Day" : "Holiday"}</AlertTitle>
            <AlertDescription>
              {calendarStatus.isWorkingDay 
                ? "You can mark attendance for this date." 
                : `Attendance disabled: ${calendarStatus.reason || "Not a working day"}`
              }
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="NORMAL" onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white dark:bg-slate-900 p-1 border">
            <TabsTrigger value="NORMAL">Normal</TabsTrigger>
            <TabsTrigger value="HONORS">Honors</TabsTrigger>
            <TabsTrigger value="MINORS">Minors</TabsTrigger>
            <TabsTrigger value="OPEN_ELECTIVE">Open Elective</TabsTrigger>
          </TabsList>

          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle>Mark Attendance - {activeTab}</CardTitle>
              <CardDescription>Select class details to fetch student list</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="date" 
                        {...form.register("date")} 
                        className="pl-9"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Class</label>
                    <Select onValueChange={(val) => form.setValue("classId", val)}>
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
                    <Select onValueChange={(val) => form.setValue("subjectId", val)}>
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

                {students && students.length > 0 && (
                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-slate-50 dark:bg-slate-900 px-4 py-3 border-b flex justify-between items-center">
                      <h3 className="font-semibold text-sm">Student List ({students.length})</h3>
                      <div className="text-xs text-muted-foreground">
                        Default: Present
                      </div>
                    </div>
                    <div className="divide-y max-h-[400px] overflow-y-auto">
                      {students.map((student: any) => (
                        <div key={student.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                              {student.studentName.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{student.studentName}</p>
                              <p className="text-xs text-muted-foreground">{student.registerNumber}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant={attendanceState[student.id] === false ? "destructive" : "outline"}
                              size="sm"
                              className={attendanceState[student.id] === false ? "" : "text-muted-foreground"}
                              onClick={() => setAttendanceState(prev => ({
                                ...prev,
                                [student.id]: false
                              }))}
                            >
                              Absent
                            </Button>
                            <Button
                              type="button"
                              variant={attendanceState[student.id] !== false ? "default" : "outline"}
                              size="sm"
                              onClick={() => setAttendanceState(prev => ({
                                ...prev,
                                [student.id]: true
                              }))}
                            >
                              Present
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button 
                    type="submit" 
                    size="lg"
                    disabled={isMarking || isAttendanceDisabled || !students?.length}
                    className="shadow-lg shadow-primary/20"
                  >
                    {isMarking ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Attendance"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
