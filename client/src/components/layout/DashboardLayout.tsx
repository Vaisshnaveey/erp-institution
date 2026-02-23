import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  LayoutDashboard,
  CalendarCheck,
  FileText,
  GraduationCap,
  ClipboardList,
  BookOpen,
  LogOut,
  User,
  School,
  Menu,
  X,
  Clock
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  href: string;
  active?: boolean;
  onClick?: () => void;
}

function SidebarItem({ icon: Icon, label, href, active, onClick }: SidebarItemProps) {
  return (
    <Link href={href} className="w-full">
      <div
        onClick={onClick}
        className={`
          flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer
          ${active 
            ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 font-medium" 
            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:translate-x-1"
          }
        `}
      >
        <Icon className={`w-5 h-5 ${active ? "text-primary-foreground" : "text-muted-foreground"}`} />
        <span>{label}</span>
      </div>
    </Link>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/faculty/dashboard" },
    { icon: CalendarCheck, label: "Attendance", href: "/faculty/attendance" },
    { icon: FileText, label: "OD Requests", href: "/faculty/od-requests" },
    { icon: GraduationCap, label: "Marks", href: "/faculty/marks" },
    { icon: BookOpen, label: "Subjects", href: "/faculty/subjects" },
    { icon: School, label: "Classes", href: "/faculty/classes" },
    { icon: Clock, label: "Timetable", href: "/faculty/timetable" },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <School className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight">UniPortal</h1>
            <p className="text-xs text-muted-foreground font-medium">Faculty Edition</p>
          </div>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => (
            <SidebarItem
              key={item.href}
              {...item}
              active={location === item.href}
              onClick={() => setIsMobileMenuOpen(false)}
            />
          ))}
        </nav>
      </div>

      <div className="mt-auto p-6">
        <div className="bg-card border rounded-xl p-4 shadow-sm mb-4">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="w-10 h-10 border-2 border-primary/10">
              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`} />
              <AvatarFallback><User className="w-4 h-4" /></AvatarFallback>
            </Avatar>
            <div className="overflow-hidden">
              <p className="font-semibold text-sm truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <div className="text-xs font-medium px-2 py-1 bg-secondary rounded-md inline-block">
            {user?.designation}
          </div>
        </div>
        
        <Button 
          variant="outline" 
          className="w-full justify-start gap-2 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
          onClick={() => logout()}
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 bg-white dark:bg-slate-900 border-r h-screen sticky top-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent side="left" className="p-0 w-72">
          <SidebarContent />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="lg:hidden p-4 border-b bg-white dark:bg-slate-900 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <School className="text-white w-4 h-4" />
            </div>
            <span className="font-bold font-display">UniPortal</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="p-4 md:p-8 max-w-7xl mx-auto animate-enter">
          {children}
        </div>
      </main>
    </div>
  );
}
