import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  BellRing,
  ImageIcon,
  Sparkles,
  Share2,
  Zap,
  ArrowRight,
  Star,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

const FEATURES = [
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    description:
      "Create and manage events with intelligent date-time handling and calendar views.",
    gradient: "from-violet-500 to-indigo-500",
  },
  {
    icon: BellRing,
    title: "Smart Reminders",
    description:
      "Automated 24h, 2h, during, and after-event reminders to keep you on track.",
    gradient: "from-pink-500 to-rose-500",
  },
  {
    icon: ImageIcon,
    title: "Media Capture",
    description:
      "Upload and organize event media with highlight selection and smart ordering.",
    gradient: "from-cyan-500 to-blue-500",
  },
  {
    icon: Sparkles,
    title: "AI Captions",
    description:
      "Generate platform-optimized captions with the right tone for every audience.",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: Zap,
    title: "AI Suggestions",
    description:
      "Get smart recommendations on best platforms and optimal posting times.",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    icon: Share2,
    title: "One-tap Sharing",
    description:
      "Share to Instagram, LinkedIn, and Facebook with a single tap via Web Share API.",
    gradient: "from-fuchsia-500 to-purple-500",
  },
];

const STATS = [
  { value: "10×", label: "Faster Content" },
  { value: "6+", label: "Platforms" },
  { value: "AI", label: "Powered" },
];

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();
  const queryClient = useQueryClient();

  const handleGetStarted = async () => {
    try {
      await queryClient.invalidateQueries();
      login();
    } catch (e: unknown) {
      const err = e as Error;
      if (err?.message === "User is already authenticated") {
        login();
      }
    }
  };

  return (
    <div className="min-h-screen aurora-bg text-foreground overflow-x-hidden">
      {/* Animated aurora orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div
          className="absolute w-[700px] h-[700px] rounded-full opacity-25 blur-3xl animate-float"
          style={{
            background: "radial-gradient(circle, oklch(0.62 0.24 278), transparent 70%)",
            top: "-280px",
            left: "-280px",
          }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full opacity-20 blur-3xl animate-float"
          style={{
            background: "radial-gradient(circle, oklch(0.65 0.2 320), transparent 70%)",
            bottom: "5%",
            right: "-150px",
            animationDelay: "2.3s",
            animationDuration: "5s",
          }}
        />
        <div
          className="absolute w-[300px] h-[300px] rounded-full opacity-10 blur-2xl animate-float"
          style={{
            background: "radial-gradient(circle, oklch(0.72 0.18 200), transparent 70%)",
            top: "40%",
            left: "60%",
            animationDelay: "1s",
            animationDuration: "6s",
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-5 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-glow-sm">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-sans font-semibold text-lg text-white tracking-tight">
            EventSync <span className="text-violet-400">AI</span>
          </span>
        </div>
        <Button
          onClick={handleGetStarted}
          disabled={isLoggingIn}
          variant="outline"
          size="sm"
          className="border-white/20 bg-white/5 hover:bg-white/10 text-white"
        >
          {isLoggingIn ? "Connecting..." : "Sign In"}
        </Button>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 pt-16 pb-24 px-6 text-center max-w-5xl mx-auto">
        <div
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-8"
          style={{ animationDelay: "0.1s" }}
        >
          <Star className="w-3.5 h-3.5 fill-current" />
          AI-Powered Event Content Automation
        </div>

        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white leading-none mb-6">
          Event content
          <br />
          <span
            className="text-transparent bg-clip-text"
            style={{
              backgroundImage:
                "linear-gradient(135deg, oklch(0.82 0.18 278), oklch(0.76 0.22 310), oklch(0.86 0.16 200))",
              filter: "drop-shadow(0 0 32px oklch(0.62 0.24 278 / 0.5))",
            }}
          >
            on autopilot.
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed font-sans font-light">
          Schedule events, capture moments, generate AI-powered captions, and
          share to social platforms — all from one beautiful dashboard.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            onClick={handleGetStarted}
            disabled={isLoggingIn}
            size="lg"
            className="group relative px-8 py-4 text-base font-semibold rounded-2xl text-white overflow-hidden shadow-glow"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
            }}
          >
            <span className="relative z-10 flex items-center gap-2">
              {isLoggingIn ? "Connecting..." : "Get Started Free"}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </Button>
          <p className="text-white/40 text-sm">No credit card required</p>
        </div>

        {/* Stats row — floating pill cards */}
        <div className="flex items-center justify-center flex-wrap gap-3 mt-14">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-3 px-5 py-3 rounded-2xl border"
              style={{
                background: "oklch(0.115 0.022 278 / 0.8)",
                borderColor: "oklch(0.22 0.04 278)",
                backdropFilter: "blur(12px)",
              }}
            >
              <div className="font-display text-2xl text-white leading-none">{s.value}</div>
              <div
                className="w-px h-5 rounded-full"
                style={{ background: "oklch(0.22 0.04 278)" }}
              />
              <div className="text-white/50 text-sm font-sans">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Dashboard mockup */}
      <section className="relative z-10 px-6 max-w-5xl mx-auto mb-32">
        <div
          className="relative rounded-3xl overflow-hidden"
          style={{
            background: "oklch(0.115 0.022 278)",
            border: "1px solid oklch(0.22 0.04 278)",
            boxShadow:
              "0 40px 80px rgba(0,0,0,0.6), 0 0 80px oklch(0.62 0.24 278 / 0.1)",
          }}
        >
          {/* Mock top bar */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
            <div className="mx-auto flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/5 border border-white/10">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-white/40 text-xs font-mono">eventsync.ai</span>
            </div>
          </div>

          {/* Mock dashboard content */}
          <div className="p-6 grid grid-cols-3 gap-4">
            {/* Stats */}
            {[
              { label: "Events", value: "12", icon: "📅", color: "violet" },
              { label: "Upcoming", value: "3", icon: "⏰", color: "green" },
              { label: "Drafts", value: "7", icon: "✍️", color: "amber" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl p-4 bg-white/5 border border-white/10"
              >
                <div className="text-2xl mb-2">{stat.icon}</div>
                <div className="text-2xl font-bold text-white font-sans">{stat.value}</div>
                <div className="text-white/40 text-xs mt-0.5">{stat.label}</div>
              </div>
            ))}

            {/* Event card mockup */}
            <div className="col-span-2 rounded-xl p-4 bg-white/5 border border-white/10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/60 text-xs uppercase tracking-wider">
                  Upcoming Events
                </span>
                <span className="text-violet-400 text-xs">View all →</span>
              </div>
              {[
                { name: "Sofia's Birthday Bash", date: "In 7 days", type: "🎂", color: "pink" },
                { name: "TechSummit 2026", date: "In 14 days", type: "🎤", color: "blue" },
              ].map((ev) => (
                <div
                  key={ev.name}
                  className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-sm">
                    {ev.type}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-medium truncate">{ev.name}</div>
                    <div className="text-white/40 text-xs">{ev.date}</div>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                </div>
              ))}
            </div>

            {/* AI chip */}
            <div className="rounded-xl p-4 bg-violet-500/10 border border-violet-500/20 flex flex-col justify-between">
              <Sparkles className="w-5 h-5 text-violet-400" />
              <div>
                <div className="text-white text-sm font-medium">AI Ready</div>
                <div className="text-white/40 text-xs mt-1">Captions generated</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 px-6 max-w-6xl mx-auto mb-32">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl sm:text-5xl text-white mb-4">
            Everything you need
          </h2>
          <p className="text-white/50 text-lg max-w-xl mx-auto font-sans font-light">
            A complete content automation system for event creators, professionals, and celebrations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group relative p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-lg`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-sans font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-white/50 text-sm leading-relaxed">
                  {feature.description}
                </p>
                <ChevronRight className="absolute bottom-5 right-5 w-4 h-4 text-white/20 group-hover:text-white/40 group-hover:translate-x-1 transition-all" />
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-6 max-w-3xl mx-auto mb-24 text-center">
        <div
          className="rounded-3xl p-12"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.52 0.24 278 / 0.15), oklch(0.48 0.22 320 / 0.1))",
            border: "1px solid oklch(0.62 0.24 278 / 0.3)",
            boxShadow: "0 0 60px oklch(0.62 0.24 278 / 0.1)",
          }}
        >
          <h2 className="font-display text-4xl text-white mb-4">
            Ready to automate your event content?
          </h2>
          <p className="text-white/60 mb-8 font-sans font-light">
            Join thousands of creators who use EventSync AI to share their best moments.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
            {["Free to start", "No setup needed", "AI-powered"].map((item) => (
              <div key={item} className="flex items-center gap-1.5 text-white/60 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                {item}
              </div>
            ))}
          </div>
          <Button
            onClick={handleGetStarted}
            disabled={isLoggingIn}
            size="lg"
            className="px-10 py-4 text-base font-semibold rounded-2xl text-white shadow-glow"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
            }}
          >
            {isLoggingIn ? "Connecting..." : "Start for Free"}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span className="text-white/50 text-sm font-sans">EventSync AI</span>
          </div>
          <p className="text-white/30 text-sm font-sans">
            © 2026. Built with{" "}
            <span className="text-rose-400">♥</span> using{" "}
            <a
              href="https://caffeine.ai"
              className="text-violet-400 hover:text-violet-300 transition-colors"
              target="_blank"
              rel="noreferrer"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
