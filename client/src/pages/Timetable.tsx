import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useTimetable } from "@/hooks/use-timetable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Clock, Book, DoorOpen, Loader2 } from "lucide-react";

const dayOrder = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export default function Timetable() {
  const { timetable, isLoading } = useTimetable();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  // Group timetable by day
  const groupedByDay: Record<string, any[]> = {};
  timetable?.forEach((entry: any) => {
    if (!groupedByDay[entry.day]) {
      groupedByDay[entry.day] = [];
    }
    groupedByDay[entry.day].push(entry);
  });

  // Sort by day order
  const sortedDays = dayOrder.filter(day => groupedByDay[day]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-display">Timetable</h1>
          <p className="text-muted-foreground">Your weekly class schedule.</p>
        </div>

        {!timetable || timetable.length === 0 ? (
          <Card>
            <CardContent className="pt-20 pb-20 text-center text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto opacity-30 mb-4" />
              <p>No timetable entries found.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {sortedDays.map((day) => (
              <Card key={day} className="overflow-hidden">
                <CardHeader className="bg-primary/5 pb-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="default">{day}</Badge>
                    <CardTitle className="text-lg">
                      {day === 'MON' ? 'Monday' :
                       day === 'TUE' ? 'Tuesday' :
                       day === 'WED' ? 'Wednesday' :
                       day === 'THU' ? 'Thursday' :
                       day === 'FRI' ? 'Friday' :
                       day === 'SAT' ? 'Saturday' : day}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-24">Time</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Class</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {groupedByDay[day]
                        ?.sort((a, b) => a.timeSlot.localeCompare(b.timeSlot))
                        .map((entry: any, idx: number) => (
                          <TableRow key={idx}>
                            <TableCell>
                              <div className="flex items-center gap-1 text-sm font-medium">
                                <Clock className="w-4 h-4 text-muted-foreground" />
                                {entry.timeSlot}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Book className="w-4 h-4 text-blue-500" />
                                <div>
                                  <p className="font-medium text-sm">{entry.subject?.subjectName}</p>
                                  <p className="text-xs text-muted-foreground">{entry.subject?.subjectCode}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <DoorOpen className="w-4 h-4 text-amber-500" />
                                <span className="text-sm">{entry.class?.className}</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
