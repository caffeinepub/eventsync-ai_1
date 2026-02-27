import { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { useGetEvents, useCreateEvent } from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  PlusCircle,
  CalendarDays,
  MapPin,
  Clock,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { EventStatus, EventType } from "../backend.d";
import type { Event } from "../backend.d";
import {
  EVENT_TYPE_CONFIG,
  formatDateTime,
  formatTime,
  getCountdownLabel,
  getDaysUntil,
} from "../lib/eventHelpers";
import { toast } from "sonner";

const EVENT_TYPE_OPTIONS = [
  { value: EventType.birthday, label: "🎂 Birthday" },
  { value: EventType.wedding, label: "💍 Wedding" },
  { value: EventType.conference, label: "🎤 Conference" },
  { value: EventType.concert, label: "🎵 Concert" },
  { value: EventType.sports, label: "⚡ Sports" },
  { value: EventType.party, label: "🎉 Party" },
  { value: EventType.other, label: "📅 Other" },
];

function groupEventsByMonth(events: Event[]): Record<string, Event[]> {
  const groups: Record<string, Event[]> = {};
  const sorted = [...events].sort((a, b) => Number(a.dateTime) - Number(b.dateTime));
  sorted.forEach((event) => {
    const d = new Date(Number(event.dateTime));
    const key = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    if (!groups[key]) groups[key] = [];
    groups[key].push(event);
  });
  return groups;
}

interface CreateEventModalProps {
  open: boolean;
  onClose: () => void;
}

function CreateEventModal({ open, onClose }: CreateEventModalProps) {
  const { identity } = useInternetIdentity();
  const createEvent = useCreateEvent();

  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("18:00");
  const [location, setLocation] = useState("");
  const [eventType, setEventType] = useState<EventType>(EventType.other);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity) return;

    const dateTimeStr = `${date}T${time}`;
    const dateTimestamp = new Date(dateTimeStr).getTime();
    if (isNaN(dateTimestamp)) {
      toast.error("Invalid date/time");
      return;
    }

    try {
      await createEvent.mutateAsync({
        id: crypto.randomUUID(),
        name: name.trim(),
        dateTime: BigInt(dateTimestamp),
        location: location.trim(),
        eventType,
        status: dateTimestamp > Date.now() ? EventStatus.upcoming : EventStatus.past,
        owner: identity.getPrincipal(),
        createdAt: BigInt(Date.now()),
      });
      toast.success("Event created! 🎉");
      setName("");
      setDate("");
      setTime("18:00");
      setLocation("");
      setEventType(EventType.other);
      onClose();
    } catch {
      toast.error("Failed to create event. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="max-w-md border-white/10"
        style={{
          background: "oklch(0.115 0.022 278)",
          boxShadow: "0 25px 50px rgba(0,0,0,0.6), 0 0 40px oklch(0.62 0.24 278 / 0.1)",
        }}
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">
            Create New Event
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-foreground/80 text-sm">Event Name *</Label>
            <Input
              placeholder="e.g. Sofia's Birthday Party"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="bg-white/5 border-white/10 focus:border-violet-500/50"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-foreground/80 text-sm">Date *</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="bg-white/5 border-white/10 focus:border-violet-500/50 text-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-foreground/80 text-sm">Time</Label>
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="bg-white/5 border-white/10 focus:border-violet-500/50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-foreground/80 text-sm">Location</Label>
            <Input
              placeholder="e.g. The Rooftop Garden"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="bg-white/5 border-white/10 focus:border-violet-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-foreground/80 text-sm">Event Type</Label>
            <Select
              value={eventType}
              onValueChange={(v) => setEventType(v as EventType)}
            >
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EVENT_TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-white/10"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createEvent.isPending || !name.trim() || !date}
              className="flex-1 text-white font-semibold rounded-xl"
              style={{
                background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
              }}
            >
              {createEvent.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Event"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function EventsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const { data: events, isLoading } = useGetEvents();

  const grouped = useMemo(() => {
    if (!events) return {};
    return groupEventsByMonth(events);
  }, [events]);

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-foreground mb-1">
            Events
          </h1>
          <p className="text-muted-foreground text-sm">
            {events?.length ?? 0} events total
          </p>
        </div>
        <Button
          onClick={() => setShowCreate(true)}
          className="rounded-xl text-white font-semibold"
          style={{
            background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
          }}
        >
          <PlusCircle className="w-4 h-4 mr-1.5" />
          New Event
        </Button>
      </div>

      {/* Events list grouped by month */}
      {isLoading ? (
        <div className="space-y-4">
          {["m1", "m2", "m3"].map((sk) => (
            <div key={sk} className="space-y-2">
              <Skeleton className="h-5 w-32 skeleton-shimmer" />
              <Skeleton className="h-20 rounded-2xl skeleton-shimmer" />
              <Skeleton className="h-20 rounded-2xl skeleton-shimmer" />
            </div>
          ))}
        </div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
            <CalendarDays className="w-8 h-8 text-violet-400" />
          </div>
          <h3 className="text-foreground font-semibold text-lg mb-2">
            No events yet
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs mb-6">
            Create your first event to start scheduling, capturing moments, and
            generating AI-powered content.
          </p>
          <Button
            onClick={() => setShowCreate(true)}
            className="rounded-xl text-white font-semibold"
            style={{
              background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
            }}
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Create First Event
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([month, monthEvents]) => (
            <div key={month}>
              <div className="flex items-center gap-3 mb-3">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                  {month}
                </h2>
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-xs text-muted-foreground">
                  {monthEvents.length} event{monthEvents.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="space-y-2">
                {monthEvents.map((event) => {
                  const typeConfig = EVENT_TYPE_CONFIG[event.eventType];
                  const days = getDaysUntil(event.dateTime);
                  return (
                    <Link key={event.id} to="/events/$eventId" params={{ eventId: event.id }}>
                      <div className="group flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/[0.08] hover:border-white/20 transition-all hover:-translate-y-0.5">
                        {/* Date block */}
                        <div className="shrink-0 w-12 text-center">
                          <div className="text-xl font-bold text-foreground font-display leading-none">
                            {new Date(Number(event.dateTime)).getDate()}
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {new Date(Number(event.dateTime)).toLocaleDateString(
                              "en-US",
                              { month: "short" }
                            )}
                          </div>
                        </div>

                        <div
                          className={`w-px h-10 rounded-full ${typeConfig.dotColor} opacity-60`}
                        />

                        {/* Event info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm">{typeConfig.emoji}</span>
                            <span className="font-semibold text-foreground truncate">
                              {event.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatTime(event.dateTime)}
                            </span>
                            {event.location && (
                              <span className="flex items-center gap-1 truncate">
                                <MapPin className="w-3 h-3 shrink-0" />
                                {event.location}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Status */}
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              event.status === EventStatus.upcoming
                                ? "bg-green-500/20 text-green-300 border-green-500/30"
                                : event.status === EventStatus.ongoing
                                ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                : "bg-gray-500/20 text-gray-300 border-gray-500/30"
                            }`}
                          >
                            {days > 0
                              ? getCountdownLabel(event.dateTime)
                              : event.status}
                          </Badge>
                          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FAB */}
      <button
        type="button"
        onClick={() => setShowCreate(true)}
        className="fixed bottom-24 right-6 lg:bottom-8 lg:right-8 w-14 h-14 rounded-2xl flex items-center justify-center shadow-glow text-white transition-all hover:scale-110 active:scale-95 z-20"
        style={{
          background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
        }}
        aria-label="Create new event"
      >
        <PlusCircle className="w-6 h-6" />
      </button>

      <CreateEventModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
      />
    </div>
  );
}
