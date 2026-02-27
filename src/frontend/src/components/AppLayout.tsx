import { type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useQueryClient } from "@tanstack/react-query";
import { useGetCallerUserProfile } from "../hooks/useQueries";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  Calendar,
  Sparkles,
  User,
  LogOut,
  Sun,
  Moon,
  Menu,
} from "lucide-react";
import { useState, useEffect } from "react";

const NAV_ITEMS = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/events", icon: Calendar, label: "Events" },
  { to: "/captions", icon: Sparkles, label: "Captions" },
  { to: "/profile", icon: User, label: "Profile" },
];

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { clear } = useInternetIdentity();
  const qc = useQueryClient();
  const location = useLocation();
  const { data: profile } = useGetCallerUserProfile();
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  // Default to dark mode on mount
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  const initials = profile?.displayName
    ? profile.displayName
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ES";

  return (
    <div className={`min-h-screen ${isDark ? "aurora-bg" : "aurora-bg-light"} text-foreground`}>
      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 flex-col z-30 border-r border-white/10 bg-black/20 backdrop-blur-xl">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-glow-sm">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-sans font-semibold text-base text-foreground tracking-tight">
                EventSync{" "}
                <span className="text-violet-400">AI</span>
              </span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
            const isActive = location.pathname === to || location.pathname.startsWith(to + "/");
            return (
              <Link key={to} to={to}>
                <div
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-violet-500/20 text-violet-300 border border-violet-500/30 shadow-glow-sm"
                      : "text-foreground/60 hover:text-foreground hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="px-3 pb-4 border-t border-white/10 pt-4">
          <div className="flex items-center gap-3 px-3 py-2">
            <Avatar className="w-8 h-8 border border-violet-500/30">
              <AvatarFallback className="bg-violet-500/20 text-violet-300 text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {profile?.displayName ?? "Guest"}
              </p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="w-7 h-7">
                  <Menu className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsDark(!isDark)}>
                  {isDark ? (
                    <Sun className="w-4 h-4 mr-2" />
                  ) : (
                    <Moon className="w-4 h-4 mr-2" />
                  )}
                  {isDark ? "Light Mode" : "Dark Mode"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 bg-black/30 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-sans font-semibold text-sm text-foreground">
            EventSync <span className="text-violet-400">AI</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={() => setIsDark(!isDark)}
          >
            {isDark ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="lg:ml-64 min-h-screen pb-24 lg:pb-0 pt-14 lg:pt-0" style={{ paddingBottom: "calc(5rem + env(safe-area-inset-bottom))" }}>
        <div className="px-4 lg:px-8 py-6 lg:py-8 max-w-5xl mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Navigation (mobile) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-black/40 backdrop-blur-xl border-t border-white/10 flex items-center"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
          const isActive = location.pathname === to || location.pathname.startsWith(to + "/");
          return (
            <Link key={to} to={to} className="flex-1">
              <div
                className={`relative flex flex-col items-center gap-1 py-3 transition-all duration-200 ${
                  isActive
                    ? "text-violet-300"
                    : "text-foreground/40 hover:text-foreground/60"
                }`}
              >
                {/* Active dot indicator above icon */}
                <span
                  className={`absolute top-1.5 w-1 h-1 rounded-full transition-all duration-300 ${
                    isActive ? "bg-violet-400 opacity-100 scale-100" : "opacity-0 scale-0"
                  }`}
                />
                {/* Icon with active background pill */}
                <span
                  className={`flex items-center justify-center w-9 h-7 rounded-xl transition-all duration-200 ${
                    isActive ? "bg-violet-500/20" : ""
                  }`}
                >
                  <Icon className={`transition-all duration-200 ${isActive ? "w-5 h-5" : "w-[18px] h-[18px]"}`} />
                </span>
                <span
                  className={`text-[10px] font-semibold tracking-wide transition-all ${
                    isActive ? "text-violet-300" : "text-foreground/40"
                  }`}
                >
                  {label}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
