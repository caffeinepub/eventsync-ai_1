import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { useGetEvents, useGetAllCaptions, useGetAISuggestion } from "../hooks/useQueries";
import { useDemoSeed } from "../hooks/useDemoSeed";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CalendarDays,
  Sparkles,
  ImageIcon,
  Clock,
  MapPin,
  ChevronRight,
  TrendingUp,
  Zap,
  PlusCircle,
} from "lucide-react";
import { EventStatus, EventType } from "../backend.d";
import {
  EVENT_TYPE_CONFIG,
  PLATFORM_CONFIG,
  formatDateTime,
  getCountdownLabel,
  getDaysUntil,
} from "../lib/eventHelpers";

function StatCard({
  icon: Icon,
  value,
  label,
  color,
  loading,
}: {
  icon: React.ElementType;
  value: number | string;
  label: string;
  color: string;
  loading?: boolean;
}) {
  return (
    <div className="relative p-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/[0.07] transition-all group overflow-hidden">
      <div
        className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity ${color} rounded-2xl blur-xl`}
        style={{ transform: "scale(0.8)" }}
      />
      <div className="relative">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}
        >
          <Icon className="w-5 h-5" />
        </div>
        {loading ? (
          <Skeleton className="h-8 w-12 mb-1 skeleton-shimmer" />
        ) : (
          <div className="text-3xl font-bold text-foreground font-sans mb-0.5">
            {value}
          </div>
        )}
        <div className="text-muted-foreground text-sm">{label}</div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  useDemoSeed();

  const { data: events, isLoading: eventsLoading } = useGetEvents();
  const { data: captions, isLoading: captionsLoading } = useGetAllCaptions();
  const { data: aiSuggestion } = useGetAISuggestion(EventType.conference);

  const stats = useMemo(() => {
    const total = events?.length ?? 0;
    const upcoming = events?.filter((e) => e.status === EventStatus.upcoming).length ?? 0;
    const drafts = captions?.filter((c) => c.isDraft).length ?? 0;
    return { total, upcoming, drafts };
  }, [events, captions]);

  const upcomingEvents = useMemo(() => {
    if (!events) return [];
    return events
      .filter((e) => e.status === EventStatus.upcoming)
      .sort((a, b) => Number(a.dateTime) - Number(b.dateTime))
      .slice(0, 3);
  }, [events]);

  const recentDrafts = useMemo(() => {
    if (!captions) return [];
    return captions
      .filter((c) => c.isDraft)
      .sort((a, b) => Number(b.updatedAt) - Number(a.updatedAt))
      .slice(0, 3);
  }, [captions]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-foreground mb-1">
            Dashboard
          </h1>
          <p className="text-muted-foreground text-sm">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <Link to="/events">
          <Button
            className="rounded-xl text-white text-sm font-semibold"
            style={{
              background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
            }}
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            New Event
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          icon={CalendarDays}
          value={stats.total}
          label="Total Events"
          color="bg-violet-500/20 text-violet-400"
          loading={eventsLoading}
        />
        <StatCard
          icon={Clock}
          value={stats.upcoming}
          label="Upcoming"
          color="bg-green-500/20 text-green-400"
          loading={eventsLoading}
        />
        <StatCard
          icon={Sparkles}
          value={stats.drafts}
          label="Drafts"
          color="bg-amber-500/20 text-amber-400"
          loading={captionsLoading}
        />
        <StatCard
          icon={ImageIcon}
          value="∞"
          label="Media Ready"
          color="bg-cyan-500/20 text-cyan-400"
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Events */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-foreground font-semibold text-base flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-violet-400" />
              Upcoming Events
            </h2>
            <Link to="/events">
              <Button variant="ghost" size="sm" className="text-violet-400 text-xs h-7">
                View all <ChevronRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </div>

          {eventsLoading ? (
            ["sk1", "sk2", "sk3"].map((sk) => (
              <div key={sk} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <Skeleton className="h-5 w-48 mb-2 skeleton-shimmer" />
                <Skeleton className="h-4 w-32 skeleton-shimmer" />
              </div>
            ))
          ) : upcomingEvents.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white/5 border border-white/10 text-center">
              <CalendarDays className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No upcoming events</p>
              <Link to="/events">
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 border-violet-500/30 text-violet-400"
                >
                  Create your first event
                </Button>
              </Link>
            </div>
          ) : (
            upcomingEvents.map((event) => {
              const typeConfig = EVENT_TYPE_CONFIG[event.eventType];
              const days = getDaysUntil(event.dateTime);
              return (
                <Link key={event.id} to="/events/$eventId" params={{ eventId: event.id }}>
                  <div className="group p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/[0.08] hover:border-white/20 transition-all hover:-translate-y-0.5">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 border ${typeConfig.bgClass}`}
                      >
                        {typeConfig.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h3 className="font-semibold text-foreground truncate">
                            {event.name}
                          </h3>
                          <span
                            className={`shrink-0 text-xs px-2 py-0.5 rounded-full border font-medium ${
                              days <= 0
                                ? "bg-gray-500/20 text-gray-300 border-gray-500/30"
                                : days <= 3
                                ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                : "bg-green-500/20 text-green-300 border-green-500/30"
                            }`}
                          >
                            {getCountdownLabel(event.dateTime)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-muted-foreground text-xs">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDateTime(event.dateTime)}
                          </span>
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 shrink-0" />
                            {event.location}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* AI Recommendations */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/5 border border-violet-500/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-violet-500/20 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <h2 className="text-foreground font-semibold text-sm">
                AI Recommendations
              </h2>
            </div>
            {aiSuggestion ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-xs text-muted-foreground mb-1">
                    Best Platform
                  </div>
                  <div className="text-sm font-medium text-foreground">
                    {PLATFORM_CONFIG[aiSuggestion.suggestedPlatform]?.label}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {aiSuggestion.platformReason}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-xs text-muted-foreground mb-1">
                    Best Time to Post
                  </div>
                  <div className="text-sm font-medium text-foreground">
                    {aiSuggestion.suggestedPostTime}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Skeleton className="h-16 rounded-xl skeleton-shimmer" />
                <Skeleton className="h-12 rounded-xl skeleton-shimmer" />
              </div>
            )}
          </div>

          {/* Draft Captions */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <h2 className="text-foreground font-semibold text-sm">
                  Draft Captions
                </h2>
              </div>
              <Link to="/captions">
                <Button variant="ghost" size="sm" className="text-violet-400 text-xs h-6 px-2">
                  All <ChevronRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
            {captionsLoading ? (
              ["cs1", "cs2"].map((cs) => (
                <Skeleton key={cs} className="h-14 mb-2 rounded-xl skeleton-shimmer" />
              ))
            ) : recentDrafts.length === 0 ? (
              <div className="text-center py-4">
                <Sparkles className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground text-xs">No drafts yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentDrafts.map((draft) => {
                  const platformConfig = PLATFORM_CONFIG[draft.platform];
                  return (
                    <div
                      key={draft.id}
                      className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/[0.08] transition-all"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-1.5 py-0 h-4 ${platformConfig.bgClass} ${platformConfig.colorClass} border-0`}
                        >
                          {platformConfig.label}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground capitalize">
                          {draft.tone}
                        </span>
                      </div>
                      <p className="text-xs text-foreground/70 line-clamp-2 leading-relaxed">
                        {draft.captionText}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick stats */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span className="text-sm font-semibold text-foreground">
                Activity
              </span>
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Events created</span>
                <span className="text-foreground font-medium">
                  {stats.total}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Captions generated</span>
                <span className="text-foreground font-medium">
                  {captions?.length ?? 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Upcoming events</span>
                <span className="text-green-400 font-medium">
                  {stats.upcoming}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
