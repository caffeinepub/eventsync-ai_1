import { useState, useRef } from "react";
import { useParams, Link } from "@tanstack/react-router";
import {
  useGetEvents,
  useGetEventReminders,
  useAcknowledgeReminder,
  useGetEventMedia,
  useAddMediaItem,
  useGetEventCaptions,
  useGetAISuggestion,
} from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Upload,
  Star,
  Sparkles,
  CheckCircle2,
  Circle,
  ImageIcon,
  Zap,
  Loader2,
} from "lucide-react";
import { ReminderType } from "../backend.d";
import type { Event } from "../backend.d";
import {
  EVENT_TYPE_CONFIG,
  PLATFORM_CONFIG,
  formatDateTime,
  formatTime,
} from "../lib/eventHelpers";
import { ExternalBlob } from "../backend.d";
import CaptionGeneratorModal from "../components/CaptionGeneratorModal";
import { toast } from "sonner";

const REMINDER_ORDER: ReminderType[] = [
  ReminderType.twentyFourHour,
  ReminderType.twoHour,
  ReminderType.duringEvent,
  ReminderType.afterEvent,
];

const REMINDER_CONFIG: Record<
  ReminderType,
  { label: string; emoji: string; description: string }
> = {
  [ReminderType.twentyFourHour]: {
    label: "24 Hours Before",
    emoji: "🌅",
    description: "Start preparing",
  },
  [ReminderType.twoHour]: {
    label: "2 Hours Before",
    emoji: "⏰",
    description: "Head over soon",
  },
  [ReminderType.duringEvent]: {
    label: "During Event",
    emoji: "📸",
    description: "Capture moments",
  },
  [ReminderType.afterEvent]: {
    label: "After Event",
    emoji: "✨",
    description: "Generate post",
  },
};

interface EventDetailContentProps {
  event: Event;
}

function EventDetailContent({ event }: EventDetailContentProps) {
  const { identity } = useInternetIdentity();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: reminders, isLoading: remindersLoading } = useGetEventReminders(event.id);
  const acknowledgeReminder = useAcknowledgeReminder();
  const { data: media, isLoading: mediaLoading } = useGetEventMedia(event.id);
  const addMediaItem = useAddMediaItem();
  const { data: captions } = useGetEventCaptions(event.id);
  const { data: aiSuggestion } = useGetAISuggestion(event.eventType);

  const [showCaptionModal, setShowCaptionModal] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [selectedMedia, setSelectedMedia] = useState<Set<string>>(new Set());
  const [highlightedMedia, setHighlightedMedia] = useState<Set<string>>(
    new Set(media?.filter((m) => m.isHighlight).map((m) => m.id) ?? [])
  );

  const typeConfig = EVENT_TYPE_CONFIG[event.eventType];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !identity) return;

    for (const file of Array.from(files)) {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
          setUploadProgress(pct);
        });

        await addMediaItem.mutateAsync({
          id: crypto.randomUUID(),
          eventId: event.id,
          owner: identity.getPrincipal(),
          blob,
          fileName: file.name,
          fileType: file.type,
          isHighlight: false,
          uploadedAt: BigInt(Date.now()),
          orderIndex: BigInt(media?.length ?? 0),
        });

        toast.success(`${file.name} uploaded!`);
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      } finally {
        setUploadProgress(null);
      }
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const toggleHighlight = (mediaId: string) => {
    setHighlightedMedia((prev) => {
      const next = new Set(prev);
      if (next.has(mediaId)) {
        next.delete(mediaId);
      } else {
        next.add(mediaId);
      }
      return next;
    });
  };

  const toggleSelect = (mediaId: string) => {
    setSelectedMedia((prev) => {
      const next = new Set(prev);
      if (next.has(mediaId)) {
        next.delete(mediaId);
      } else {
        next.add(mediaId);
      }
      return next;
    });
  };

  const handleAcknowledge = async (reminderId: string) => {
    try {
      await acknowledgeReminder.mutateAsync({
        reminderId,
        eventId: event.id,
      });
      toast.success("Reminder acknowledged!");
    } catch {
      toast.error("Failed to acknowledge reminder.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link to="/events">
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground -ml-2"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Events
        </Button>
      </Link>

      {/* Event header */}
      <div
        className="p-6 rounded-3xl border"
        style={{
          background: "linear-gradient(135deg, oklch(0.52 0.24 278 / 0.1), oklch(0.48 0.22 320 / 0.05))",
          borderColor: "oklch(0.62 0.24 278 / 0.3)",
        }}
      >
        <div className="flex items-start gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl border shrink-0 ${typeConfig.bgClass}`}
          >
            {typeConfig.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h1 className="font-display text-2xl sm:text-3xl text-foreground leading-tight">
                {event.name}
              </h1>
              <Badge
                variant="outline"
                className={`shrink-0 capitalize ${typeConfig.bgClass} ${typeConfig.colorClass} border-0 text-xs`}
              >
                {typeConfig.label}
              </Badge>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-violet-400" />
                {formatDateTime(event.dateTime)} at {formatTime(event.dateTime)}
              </span>
              {event.location && (
                <span className="flex items-center gap-1.5 sm:ml-3">
                  <MapPin className="w-4 h-4 text-violet-400" />
                  {event.location}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* AI Suggestion chip */}
        {aiSuggestion && (
          <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
            <Zap className="w-4 h-4 text-violet-400 shrink-0" />
            <div className="text-xs text-violet-300">
              <span className="font-semibold">AI suggests:</span>{" "}
              Post on{" "}
              <span className="text-violet-200">
                {PLATFORM_CONFIG[aiSuggestion.suggestedPlatform]?.label}
              </span>{" "}
              at{" "}
              <span className="text-violet-200">
                {aiSuggestion.suggestedPostTime}
              </span>
              {" "}— {aiSuggestion.platformReason}
            </div>
          </div>
        )}
      </div>

      {/* Reminder Timeline */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <h2 className="text-foreground font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-violet-400" />
          Reminder Timeline
        </h2>
        {remindersLoading ? (
          <div className="space-y-3">
            {["r1", "r2", "r3", "r4"].map((sk) => (
              <Skeleton key={sk} className="h-14 rounded-xl skeleton-shimmer" />
            ))}
          </div>
        ) : !reminders || reminders.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">
            Reminders will appear here once the event is created.
          </p>
        ) : (
          <div className="space-y-2">
            {REMINDER_ORDER.map((reminderType, idx) => {
              const reminder = reminders.find((r) => r.reminderType === reminderType);
              const config = REMINDER_CONFIG[reminderType];
              const isAcknowledged = reminder?.acknowledged ?? false;
              const isLast = idx === REMINDER_ORDER.length - 1;

              return (
                <div key={reminderType} className="flex items-start gap-3">
                  {/* Timeline line */}
                  <div className="flex flex-col items-center shrink-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                        isAcknowledged
                          ? "bg-violet-500/30 border-violet-500/60"
                          : "bg-white/5 border-white/20"
                      }`}
                    >
                      {isAcknowledged ? (
                        <CheckCircle2 className="w-4 h-4 text-violet-400" />
                      ) : (
                        <Circle className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    {!isLast && (
                      <div
                        className={`w-0.5 h-6 mt-1 ${
                          isAcknowledged ? "bg-violet-500/40" : "bg-white/10"
                        }`}
                      />
                    )}
                  </div>

                  {/* Content */}
                  <div
                    className={`flex-1 flex items-center justify-between p-3 rounded-xl border transition-all mb-2 ${
                      isAcknowledged
                        ? "opacity-50 bg-white/[0.02] border-white/5"
                        : "bg-white/5 border-white/10 hover:bg-white/[0.08]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base">{config.emoji}</span>
                        <span
                          className={`text-sm font-medium ${
                            isAcknowledged
                              ? "line-through text-muted-foreground"
                              : "text-foreground"
                          }`}
                        >
                          {config.label}
                        </span>
                      </div>
                      {reminder && (
                        <p className="text-xs text-muted-foreground mt-0.5 ml-6">
                          {reminder.message}
                        </p>
                      )}
                    </div>
                    {reminder && !isAcknowledged && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-violet-400 hover:text-violet-300 text-xs h-7 px-2"
                        onClick={() => handleAcknowledge(reminder.id)}
                        disabled={acknowledgeReminder.isPending}
                      >
                        {acknowledgeReminder.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          "Mark done"
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Media Grid */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-foreground font-semibold flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-violet-400" />
            Media
            {media && media.length > 0 && (
              <span className="text-xs text-muted-foreground font-normal">
                ({media.length} items
                {selectedMedia.size > 0 && `, ${selectedMedia.size} selected`})
              </span>
            )}
          </h2>
          <div className="flex items-center gap-2">
            {uploadProgress !== null && (
              <span className="text-xs text-violet-400">
                {uploadProgress}%
              </span>
            )}
            <Button
              variant="outline"
              size="sm"
              className="border-white/10 text-sm rounded-xl"
              onClick={() => fileInputRef.current?.click()}
              disabled={addMediaItem.isPending}
            >
              {addMediaItem.isPending ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 mr-1.5" />
              )}
              Upload
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        </div>

        {mediaLoading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {["m1", "m2", "m3", "m4", "m5", "m6"].map((sk) => (
              <Skeleton key={sk} className="aspect-square rounded-xl skeleton-shimmer" />
            ))}
          </div>
        ) : !media || media.length === 0 ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-12 h-auto flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-white/10 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-violet-400" />
            </div>
            <div>
              <p className="text-foreground text-sm font-medium">
                Upload media
              </p>
              <p className="text-muted-foreground text-xs mt-0.5">
                Photos and videos from this event
              </p>
            </div>
          </Button>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {media.map((item) => {
              const isSelected = selectedMedia.has(item.id);
              const isHighlighted = highlightedMedia.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className="relative group aspect-square rounded-xl overflow-hidden border border-white/10 cursor-pointer w-full"
                  onClick={() => toggleSelect(item.id)}
                >
                  <img
                    src={item.blob.getDirectURL()}
                    alt={item.fileName}
                    className="w-full h-full object-cover transition-all group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all" />

                  {/* Checkbox */}
                  <div
                    className={`absolute top-2 left-2 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      isSelected
                        ? "bg-violet-500 border-violet-500"
                        : "bg-black/40 border-white/40 opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    {isSelected && (
                      <CheckCircle2 className="w-3 h-3 text-white" />
                    )}
                  </div>

                  {/* Highlight star */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleHighlight(item.id);
                    }}
                    className={`absolute top-2 right-2 w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                      isHighlighted
                        ? "bg-amber-500/80 opacity-100"
                        : "bg-black/40 opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        isHighlighted
                          ? "text-white fill-current"
                          : "text-white"
                      }`}
                    />
                  </button>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Captions section */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-foreground font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            AI Captions
            {captions && captions.length > 0 && (
              <span className="text-xs text-muted-foreground font-normal">
                ({captions.length} draft{captions.length !== 1 ? "s" : ""})
              </span>
            )}
          </h2>
          <Button
            onClick={() => setShowCaptionModal(true)}
            className="rounded-xl text-white text-sm font-semibold"
            style={{
              background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
            }}
          >
            <Sparkles className="w-3.5 h-3.5 mr-1.5" />
            Generate
          </Button>
        </div>

        {!captions || captions.length === 0 ? (
          <div className="text-center py-6">
            <Sparkles className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No captions yet. Generate your first AI caption!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {captions.map((caption) => (
              <div
                key={caption.id}
                className="p-3 rounded-xl bg-white/5 border border-white/10"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Badge
                    variant="outline"
                    className="text-xs bg-violet-500/10 border-violet-500/20 text-violet-300"
                  >
                    {caption.platform}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="text-xs bg-white/5 border-white/10 text-muted-foreground capitalize"
                  >
                    {caption.tone}
                  </Badge>
                  {caption.isDraft && (
                    <Badge
                      variant="outline"
                      className="text-xs bg-amber-500/10 border-amber-500/20 text-amber-300 ml-auto"
                    >
                      Draft
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed line-clamp-3">
                  {caption.captionText}
                </p>
                {caption.hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {caption.hashtags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="text-xs text-violet-400/60"
                      >
                        #{tag}
                      </span>
                    ))}
                    {caption.hashtags.length > 4 && (
                      <span className="text-xs text-muted-foreground">
                        +{caption.hashtags.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <CaptionGeneratorModal
        open={showCaptionModal}
        onClose={() => setShowCaptionModal(false)}
        event={event}
      />
    </div>
  );
}

export default function EventDetailPage() {
  const { eventId } = useParams({ from: "/events/$eventId" });
  const { data: events, isLoading } = useGetEvents();

  const event = events?.find((e) => e.id === eventId);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32 skeleton-shimmer" />
        <Skeleton className="h-40 rounded-3xl skeleton-shimmer" />
        <Skeleton className="h-64 rounded-2xl skeleton-shimmer" />
        <Skeleton className="h-48 rounded-2xl skeleton-shimmer" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
          <span className="text-2xl">🔍</span>
        </div>
        <h2 className="text-foreground font-semibold text-lg mb-2">
          Event not found
        </h2>
        <p className="text-muted-foreground text-sm mb-4">
          This event doesn't exist or was removed.
        </p>
        <Link to="/events">
          <Button
            variant="outline"
            className="border-violet-500/30 text-violet-400"
          >
            Back to Events
          </Button>
        </Link>
      </div>
    );
  }

  return <EventDetailContent event={event} />;
}
