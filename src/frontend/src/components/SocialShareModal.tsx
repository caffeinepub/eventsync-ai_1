import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Share2, Copy, Check, ExternalLink } from "lucide-react";
import { PlatformType } from "../backend.d";
import { PLATFORM_CONFIG } from "../lib/eventHelpers";
import { toast } from "sonner";

interface SocialShareModalProps {
  open: boolean;
  onClose: () => void;
  captionText: string;
  hashtags: string[];
  platform: PlatformType;
  eventName: string;
}

export default function SocialShareModal({
  open,
  onClose,
  captionText,
  hashtags,
  platform,
  eventName,
}: SocialShareModalProps) {
  const [copied, setCopied] = useState(false);

  const fullText = `${captionText}\n\n${hashtags.map((h) => `#${h}`).join(" ")}`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${eventName} Post`,
          text: fullText,
        });
        toast.success("Shared successfully!");
      } catch (err: unknown) {
        const error = err as Error;
        if (error?.name !== "AbortError") {
          handleCopy();
        }
      }
    } else {
      handleCopy();
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    toast.success("Caption copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const platformConfig = PLATFORM_CONFIG[platform];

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
          <DialogTitle className="flex items-center gap-2 font-display text-xl text-foreground">
            <Share2 className="w-5 h-5 text-violet-400" />
            Share Your Post
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          {/* Post Preview */}
          <div
            className="p-4 rounded-2xl border"
            style={{
              background: "oklch(0.13 0.025 278)",
              borderColor: "oklch(0.22 0.04 278)",
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                ES
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">Your Profile</div>
                <div className={`text-xs ${platformConfig.colorClass}`}>
                  {platformConfig.label}
                </div>
              </div>
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
              {captionText}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {hashtags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs text-violet-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Platform buttons (visual only) */}
          <div>
            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">
              Share to
            </p>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(PLATFORM_CONFIG).map(([p, config]) => (
                <button
                  key={p}
                  type="button"
                  onClick={handleShare}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-medium transition-all hover:brightness-110 ${
                    p === platform
                      ? `${config.bgClass} ${config.colorClass}`
                      : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                  }`}
                >
                  <ExternalLink className="w-3 h-3" />
                  {config.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              onClick={handleCopy}
              className="border-white/10 rounded-xl"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2 text-green-400" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Text
                </>
              )}
            </Button>
            <Button
              onClick={handleShare}
              className="text-white font-semibold rounded-xl"
              style={{
                background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
              }}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
