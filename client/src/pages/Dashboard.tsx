import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, Users, FileBarChart, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

// Mock data for the dashboard chart
const data = [
  { name: 'Mon', attendance: 85 },
  { name: 'Tue', attendance: 88 },
  { name: 'Wed', attendance: 92 },
  { name: 'Thu', attendance: 87 },
  { name: 'Fri', attendance: 90 },
];

export default function Dashboard() {
  const { user } = useAuth();

  const stats = [
    { label: "Assigned Classes", value: "3", icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Pending ODs", value: "12", icon: FileBarChart, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Weekly Attendance", value: "89%", icon: Calendar, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Next Class", value: "10:00 AM", icon: Clock, color: "text-purple-500", bg: "bg-purple-500/10" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Welcome back, {user?.name}. Here's what's happening today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-none shadow-md hover:shadow-lg transition-all duration-300">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${stat.bg}`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <h3 className="text-2xl font-bold font-display">{stat.value}</h3>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart Section */}
          <div className="lg:col-span-2">
            <Card className="border-none shadow-md h-full">
              <CardHeader>
                <CardTitle>Attendance Overview</CardTitle>
                <CardDescription>Average attendance per day for the current week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} dy={10} />
                      <YAxis tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'var(--card)', 
                          borderRadius: '8px', 
                          border: 'none', 
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
                        }} 
                      />
                      <Bar 
                        dataKey="attendance" 
                        fill="var(--primary)" 
                        radius={[4, 4, 0, 0]} 
                        barSize={40}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions / Notifications */}
          <div>
            <Card className="border-none shadow-md h-full">
              <CardHeader>
                <CardTitle>Today's Schedule</CardTitle>
                <CardDescription>Upcoming classes and duties</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {[
                    { time: "09:00 AM", class: "CSE-A", subject: "Data Structures", type: "Lecture" },
                    { time: "11:00 AM", class: "CSE-B", subject: "Algorithms", type: "Lab" },
                    { time: "02:00 PM", class: "IT-A", subject: "Web Dev", type: "Lecture" },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4 relative">
                      {i !== 2 && (
                        <div className="absolute left-[19px] top-8 bottom-[-24px] w-0.5 bg-slate-100 dark:bg-slate-800" />
                      )}
                      <div className="w-10 text-xs font-semibold text-muted-foreground pt-1">
                        {item.time}
                      </div>
                      <div className="flex-1 bg-slate-50 dark:bg-slate-900 rounded-lg p-3 border border-slate-100 dark:border-slate-800">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-semibold text-sm">{item.subject}</h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                            {item.type}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">Class {item.class}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
