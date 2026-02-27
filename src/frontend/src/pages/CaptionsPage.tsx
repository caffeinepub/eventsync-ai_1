import { useMemo, useState } from "react";
import { useGetAllCaptions, useGetEvents } from "../hooks/useQueries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, Copy, Share2, Check, Filter } from "lucide-react";
import { PlatformType } from "../backend.d";
import type { CaptionDraft } from "../backend.d";
import { PLATFORM_CONFIG, TONE_CONFIG } from "../lib/eventHelpers";
import SocialShareModal from "../components/SocialShareModal";
import { toast } from "sonner";

function CaptionCard({ caption, eventName }: { caption: CaptionDraft; eventName?: string }) {
  const [copied, setCopied] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const platformConfig = PLATFORM_CONFIG[caption.platform];
  const toneConfig = TONE_CONFIG[caption.tone];

  const handleCopy = async () => {
    const fullText = `${caption.captionText}\n\n${caption.hashtags.map((h) => `#${h}`).join(" ")}`;
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/[0.07] hover:border-white/20 transition-all group">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center flex-wrap gap-1.5">
            <Badge
              variant="outline"
              className={`text-xs ${platformConfig.bgClass} ${platformConfig.colorClass} border-0 h-5`}
            >
              {platformConfig.label}
            </Badge>
            <Badge
              variant="outline"
              className="text-xs bg-white/5 border-white/10 text-muted-foreground h-5"
            >
              {toneConfig.emoji} {toneConfig.label}
            </Badge>
            {caption.isDraft && (
              <Badge
                variant="outline"
                className="text-xs bg-amber-500/10 border-amber-500/20 text-amber-300 h-5"
              >
                Draft
              </Badge>
            )}
          </div>
          {eventName && (
            <span className="text-xs text-muted-foreground shrink-0">
              {eventName}
            </span>
          )}
        </div>

        <p className="text-sm text-foreground/80 leading-relaxed mb-3">
          {caption.captionText}
        </p>

        {caption.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {caption.hashtags.map((tag) => (
              <span
                key={tag}
                className="text-xs text-violet-400/70 bg-violet-500/10 px-1.5 py-0.5 rounded"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 pt-2 border-t border-white/5">
          <span className="text-xs text-muted-foreground flex-1">
            {new Date(Number(caption.createdAt)).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={handleCopy}
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-green-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-violet-400 hover:text-violet-300"
            onClick={() => setShowShare(true)}
          >
            <Share2 className="w-3.5 h-3.5 mr-1" />
            Share
          </Button>
        </div>
      </div>

      <SocialShareModal
        open={showShare}
        onClose={() => setShowShare(false)}
        captionText={caption.captionText}
        hashtags={caption.hashtags}
        platform={caption.platform}
        eventName={eventName ?? "Event"}
      />
    </>
  );
}

export default function CaptionsPage() {
  const { data: captions, isLoading } = useGetAllCaptions();
  const { data: events } = useGetEvents();
  const [filterPlatform, setFilterPlatform] = useState<PlatformType | "all">("all");

  const eventMap = useMemo(() => {
    const map: Record<string, string> = {};
    events?.forEach((e) => { map[e.id] = e.name; });
    return map;
  }, [events]);

  const filtered = useMemo(() => {
    if (!captions) return [];
    if (filterPlatform === "all") return captions;
    return captions.filter((c) => c.platform === filterPlatform);
  }, [captions, filterPlatform]);

  const drafts = filtered.filter((c) => c.isDraft);
  const published = filtered.filter((c) => !c.isDraft);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-foreground mb-1">
            Captions
          </h1>
          <p className="text-muted-foreground text-sm">
            {captions?.length ?? 0} captions generated
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-muted-foreground" />
        {["all", ...Object.values(PlatformType)].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setFilterPlatform(p as PlatformType | "all")}
            className={`px-3 py-1 rounded-full text-sm transition-all ${
              filterPlatform === p
                ? "bg-violet-500/20 border border-violet-500/30 text-violet-300"
                : "bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10"
            }`}
          >
            {p === "all"
              ? "All"
              : PLATFORM_CONFIG[p as PlatformType]?.label ?? p}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {["c1", "c2", "c3"].map((sk) => (
            <Skeleton key={sk} className="h-36 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-violet-400" />
          </div>
          <h3 className="text-foreground font-semibold text-lg mb-2">
            No captions yet
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs">
            Go to an event and click "Generate Caption" to create your first AI-powered post.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {drafts.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Drafts ({drafts.length})
              </h2>
              <div className="space-y-3">
                {drafts.map((c) => (
                  <CaptionCard
                    key={c.id}
                    caption={c}
                    eventName={eventMap[c.eventId]}
                  />
                ))}
              </div>
            </div>
          )}
          {published.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Published ({published.length})
              </h2>
              <div className="space-y-3">
                {published.map((c) => (
                  <CaptionCard
                    key={c.id}
                    caption={c}
                    eventName={eventMap[c.eventId]}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
