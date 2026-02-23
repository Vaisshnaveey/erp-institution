import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginRequest } from "@shared/routes";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { School, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";

export default function Login() {
  const { login, isLoggingIn, user } = useAuth();
  const [, setLocation] = useLocation();

  if (user) {
    setLocation("/faculty/dashboard");
    return null;
  }

  const { register, handleSubmit, formState: { errors } } = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginRequest) => {
    login(data);
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50 dark:bg-slate-950">
      {/* Left Panel - Hero */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center text-white p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-indigo-900/40 z-10" />
        
        {/* Abstract shapes */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-1000" />

        <div className="relative z-20 max-w-lg">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/20 shadow-xl">
            <School className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-display text-5xl font-bold mb-6 leading-tight">
            Academic Excellence Management
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            A comprehensive ERP solution for faculty members to manage attendance, marks, and academic duties efficiently.
          </p>
          
          <div className="mt-12 grid grid-cols-2 gap-6">
            <div className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
              <h3 className="font-semibold text-lg mb-1">Real-time</h3>
              <p className="text-sm text-slate-400">Instant updates across the platform</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
              <h3 className="font-semibold text-lg mb-1">Secure</h3>
              <p className="text-sm text-slate-400">Enterprise-grade security standards</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <Card className="w-full max-w-md border-0 shadow-none bg-transparent">
          <CardHeader className="space-y-1 px-0">
            <CardTitle className="text-3xl font-display font-bold tracking-tight">
              Welcome back
            </CardTitle>
            <CardDescription className="text-base">
              Please enter your faculty credentials to access the portal
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="facultyId">Faculty ID</Label>
                <Input 
                  id="facultyId" 
                  placeholder="e.g. FAC001" 
                  {...register("facultyId")}
                  className="h-11 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus:ring-primary/20" 
                />
                {errors.facultyId && (
                  <p className="text-sm text-destructive font-medium">{errors.facultyId.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  {...register("password")}
                  className="h-11 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus:ring-primary/20" 
                />
                {errors.password && (
                  <p className="text-sm text-destructive font-medium">{errors.password.message}</p>
                )}
              </div>

              <Button 
                type="submit" 
                disabled={isLoggingIn}
                className="w-full h-11 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="px-0 flex flex-col items-center gap-4">
            <div className="text-sm text-muted-foreground text-center">
              Forgot your credentials? Contact the <a href="#" className="text-primary hover:underline font-medium">IT Administration</a>.
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
