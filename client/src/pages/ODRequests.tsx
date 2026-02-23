import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useODRequests } from "@/hooks/use-od";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X, Clock } from "lucide-react";
import { format } from "date-fns";

export default function ODRequests() {
  const { odRequests, isLoading, updateStatus, isUpdating } = useODRequests();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold">OD Approval</h1>
          <p className="text-muted-foreground mt-2">Manage On-Duty requests from students.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="h-32 bg-slate-100 dark:bg-slate-800" />
                <CardContent className="h-20" />
              </Card>
            ))
          ) : odRequests?.length === 0 ? (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              No pending OD requests found.
            </div>
          ) : (
            odRequests?.map((req: any) => (
              <Card key={req.id} className="overflow-hidden border-none shadow-md hover:shadow-lg transition-all duration-300 group">
                <div className="h-2 bg-gradient-to-r from-blue-500 to-indigo-600" />
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant={
                      req.status === 'approved' ? 'default' : 
                      req.status === 'rejected' ? 'destructive' : 'secondary'
                    }>
                      {req.status.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format(new Date(req.date), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{req.student.studentName}</CardTitle>
                  <CardDescription>ID: {req.student.registerNumber}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg text-sm">
                      <p className="font-semibold text-xs text-muted-foreground mb-1">REASON</p>
                      {req.reason}
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Subject:</span> {req.subject.subjectName}
                    </div>
                    
                    {req.status === 'pending' && (
                      <div className="flex gap-2 pt-2">
                        <Button 
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700" 
                          size="sm"
                          onClick={() => updateStatus({ id: req.id, status: 'approved' })}
                          disabled={isUpdating}
                        >
                          <Check className="w-4 h-4 mr-1" /> Approve
                        </Button>
                        <Button 
                          variant="destructive" 
                          className="flex-1" 
                          size="sm"
                          onClick={() => updateStatus({ id: req.id, status: 'rejected' })}
                          disabled={isUpdating}
                        >
                          <X className="w-4 h-4 mr-1" /> Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
