"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { getUserProfile } from "@/lib/db";
import { Logo } from "@/app/components/logo";
import { 
  LayoutDashboard, 
  MessageSquare,
  Briefcase,
  Users,
  History, 
  BarChart2, 
  User as UserIcon, 
  Settings,
  LogOut,
  ChevronDown,
  Menu,
  X,
  BookOpen
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    } else if (user) {
      getUserProfile(user.uid)
        .then(profile => {
          if (!profile?.cefrLevel && pathname !== "/dashboard/placement") {
            router.push("/dashboard/placement");
          } else {
            setCheckingProfile(false);
          }
        })
        .catch(err => {
          console.error("Failed to fetch user profile in layout:", err);
          setCheckingProfile(false);
        });
    }
  }, [user, loading, router, pathname]);

  if (loading || !user || checkingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="animate-pulse flex flex-col items-center">
          <Logo size="lg" />
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Casual", href: "/dashboard/casual", icon: MessageSquare },
    { name: "Interview", href: "/dashboard/interview", icon: Briefcase },
    { name: "Role Play", href: "/dashboard/roleplay", icon: Users },
    { name: "Vocab Bank", href: "/dashboard/vocab", icon: BookOpen },
    { name: "History", href: "/dashboard/history", icon: History },
    { name: "Feedback", href: "/dashboard/feedback", icon: BarChart2 },
    { name: "Profile", href: "/dashboard/profile", icon: UserIcon },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#05050A] flex font-sans">
      
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-[#0A0B14] border-b border-slate-800/60 z-50 flex items-center justify-between px-4">
        <Logo size="sm" />
        <button 
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 text-slate-300 hover:text-white hover:bg-slate-800/50 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[60] flex">
          {/* Overlay */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          {/* Drawer */}
          <div className="relative w-64 bg-[#0A0B14] border-r border-slate-800/60 h-full flex flex-col transform transition-transform duration-300 ease-in-out shadow-2xl">
            <div className="p-6 flex items-center justify-between">
              <Logo size="sm" />
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-4 mt-2 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link 
                    key={item.name} 
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-medium text-sm ${
                      isActive 
                        ? "bg-purple-900/40 text-purple-100 border border-purple-500/20 shadow-[0_0_15px_rgba(124,58,237,0.1)]" 
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? "text-purple-400" : "text-slate-500"}`} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-800/60">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition-colors text-left"
              >
                <LogOut className="w-5 h-5" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 fixed inset-y-0 left-0 bg-[#0A0B14] border-r border-slate-800/60 flex-col z-50">
        <div className="p-6 flex items-center">
          <Logo size="sm" />
        </div>
        
        <nav className="flex-1 px-4 mt-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-medium text-sm ${
                  isActive 
                    ? "bg-purple-900/40 text-purple-100 border border-purple-500/20 shadow-[0_0_15px_rgba(124,58,237,0.1)]" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "text-purple-400" : "text-slate-500"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 min-h-screen relative overflow-y-auto pt-16 md:pt-0">
        {/* Top Header (User Dropdown) - Hidden on Mobile */}
        <header className="hidden md:block absolute top-0 right-0 p-6 z-40">
          <div className="relative">
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-3 hover:bg-slate-900/50 p-1.5 pr-4 rounded-full transition-colors border border-transparent hover:border-slate-800/60"
            >
              <div className="w-8 h-8 rounded-full bg-purple-900/50 text-purple-200 flex items-center justify-center text-sm font-bold border border-purple-500/30 shadow-[0_0_10px_rgba(124,58,237,0.2)]">
                {user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-slate-300">
                {user.displayName || user.email?.split("@")[0]}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-500" />
            </button>
            
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-[#0A0B14] border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-50">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-slate-900/80 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="p-4 sm:p-8 pt-8 md:pt-24 max-w-[1400px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
