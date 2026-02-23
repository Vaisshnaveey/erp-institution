import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Attendance from "@/pages/Attendance";
import ODRequests from "@/pages/ODRequests";
import Marks from "@/pages/Marks";
import Subjects from "@/pages/Subjects";
import Classes from "@/pages/Classes";
import Timetable from "@/pages/Timetable";
import { useAuth } from "@/hooks/use-auth";

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-primary/20 rounded-xl mb-4" />
          <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/faculty/login" />;
  }

  return <Component {...rest} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/faculty/login" component={Login} />
      
      {/* Protected Routes */}
      <Route path="/faculty/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/faculty/attendance">
        <ProtectedRoute component={Attendance} />
      </Route>
      <Route path="/faculty/od-requests">
        <ProtectedRoute component={ODRequests} />
      </Route>
      <Route path="/faculty/marks">
        <ProtectedRoute component={Marks} />
      </Route>
      <Route path="/faculty/subjects">
        <ProtectedRoute component={Subjects} />
      </Route>
      <Route path="/faculty/classes">
        <ProtectedRoute component={Classes} />
      </Route>
      <Route path="/faculty/timetable">
        <ProtectedRoute component={Timetable} />
      </Route>

      {/* Default Redirect */}
      <Route path="/">
        <Redirect to="/faculty/login" />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
