import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Loader2,
  Copy,
  Share2,
  Check,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { PlatformType, Tone } from "../backend.d";
import type { Event } from "../backend.d";
import { useCreateCaption } from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  PLATFORM_CONFIG,
  TONE_CONFIG,
  generateCaption,
} from "../lib/eventHelpers";
import { toast } from "sonner";
import SocialShareModal from "./SocialShareModal";

interface CaptionGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  event: Event;
}

type Step = "platform" | "tone" | "generating" | "result";

const STEPS = [
  { id: "platform", label: "Platform" },
  { id: "tone", label: "Tone" },
  { id: "result", label: "Caption" },
] as const;

function StepIndicator({ currentStep }: { currentStep: Step }) {
  const activeIndex =
    currentStep === "platform"
      ? 0
      : currentStep === "tone"
        ? 1
        : 2; // "generating" + "result" both show step 3 active

  return (
    <div className="flex items-center gap-0 w-full mb-5">
      {STEPS.map((step, idx) => {
        const isDone = idx < activeIndex;
        const isActive = idx === activeIndex;
        return (
          <div key={step.id} className="flex items-center flex-1 last:flex-none">
            {/* Node */}
            <div className="flex flex-col items-center gap-1 shrink-0">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300 ${
                  isDone
                    ? "bg-violet-500 border-violet-500 text-white"
                    : isActive
                      ? "bg-violet-500/20 border-violet-500 text-violet-300"
                      : "bg-white/5 border-white/20 text-muted-foreground"
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>
              <span
                className={`text-[10px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "text-violet-300"
                    : isDone
                      ? "text-violet-400/70"
                      : "text-muted-foreground/50"
                }`}
              >
                {step.label}
              </span>
            </div>
            {/* Connector line — not after last */}
            {idx < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mb-4 rounded-full transition-all duration-500 ${
                  idx < activeIndex ? "bg-violet-500/60" : "bg-white/10"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function CaptionGeneratorModal({
  open,
  onClose,
  event,
}: CaptionGeneratorModalProps) {
  const { identity } = useInternetIdentity();
  const createCaption = useCreateCaption();

  const [step, setStep] = useState<Step>("platform");
  const [platform, setPlatform] = useState<PlatformType>(PlatformType.instagram);
  const [tone, setTone] = useState<Tone>(Tone.fun);
  const [captionText, setCaptionText] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  const handleGenerate = async () => {
    setStep("generating");
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const { captionText: text, hashtags: tags } = generateCaption(
      platform,
      tone,
      event.name,
      event.eventType,
      event.location,
    );
    setCaptionText(text);
    setHashtags(tags);
    setStep("result");
  };

  const handleSaveDraft = async () => {
    if (!identity) return;
    try {
      const id = await createCaption.mutateAsync({
        id: crypto.randomUUID(),
        eventId: event.id,
        owner: identity.getPrincipal(),
        captionText,
        hashtags,
        platform,
        tone,
        isDraft: true,
        emojiFormatted: true,
        createdAt: BigInt(Date.now()),
        updatedAt: BigInt(Date.now()),
      });
      setSavedId(id);
      toast.success("Caption saved as draft!");
    } catch {
      toast.error("Failed to save caption draft.");
    }
  };

  const handleCopy = async () => {
    const fullText = `${captionText}\n\n${hashtags.map((h) => `#${h}`).join(" ")}`;
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setStep("platform");
    setCaptionText("");
    setHashtags([]);
    setSavedId(null);
    onClose();
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
        <DialogContent
          className="max-w-lg border-white/10"
          style={{
            background: "oklch(0.115 0.022 278)",
            boxShadow: "0 25px 50px rgba(0,0,0,0.6), 0 0 40px oklch(0.62 0.24 278 / 0.1)",
          }}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display text-xl text-foreground">
              <Sparkles className="w-5 h-5 text-violet-400" />
              AI Caption Generator
            </DialogTitle>
          </DialogHeader>

          <StepIndicator currentStep={step} />

          {/* Step: Platform selection */}
          {step === "platform" && (
            <div className="mt-4 space-y-4">
              <p className="text-muted-foreground text-sm">
                Choose the platform for your post
              </p>
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(PLATFORM_CONFIG).map(([p, config]) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p as PlatformType)}
                    className={`p-4 rounded-2xl border-2 transition-all text-center ${
                      platform === p
                        ? "border-violet-500/60 bg-violet-500/10"
                        : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/[0.08]"
                    }`}
                  >
                    <div className="text-2xl mb-2">
                      {p === PlatformType.instagram
                        ? "📸"
                        : p === PlatformType.linkedIn
                        ? "💼"
                        : "📘"}
                    </div>
                    <div className={`text-sm font-medium ${config.colorClass}`}>
                      {config.label}
                    </div>
                  </button>
                ))}
              </div>
              <Button
                onClick={() => setStep("tone")}
                className="w-full text-white font-semibold rounded-xl"
                style={{
                  background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
                }}
              >
                Next: Choose Tone <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}

          {/* Step: Tone selection */}
          {step === "tone" && (
            <div className="mt-4 space-y-4">
              <button
                type="button"
                onClick={() => setStep("platform")}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <p className="text-muted-foreground text-sm">
                Choose the tone for your caption
              </p>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(TONE_CONFIG).map(([t, config]) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t as Tone)}
                    className={`p-4 rounded-2xl border-2 transition-all text-left ${
                      tone === t
                        ? "border-violet-500/60 bg-violet-500/10"
                        : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/[0.08]"
                    }`}
                  >
                    <div className="text-xl mb-1.5">{config.emoji}</div>
                    <div className="text-sm font-semibold text-foreground">
                      {config.label}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                      {config.description}
                    </div>
                  </button>
                ))}
              </div>
              <Button
                onClick={handleGenerate}
                className="w-full text-white font-semibold rounded-xl"
                style={{
                  background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
                }}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Caption
              </Button>
            </div>
          )}

          {/* Step: Generating */}
          {step === "generating" && (
            <div className="mt-8 flex flex-col items-center gap-4 py-8">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center animate-pulse-glow"
                style={{
                  background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
                }}
              >
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div className="text-center">
                <p className="text-foreground font-semibold mb-1">
                  Generating your caption...
                </p>
                <p className="text-muted-foreground text-sm">
                  AI is crafting the perfect{" "}
                  <span className="text-violet-400">
                    {TONE_CONFIG[tone].label.toLowerCase()}
                  </span>{" "}
                  caption for{" "}
                  <span className="text-violet-400">
                    {PLATFORM_CONFIG[platform].label}
                  </span>
                </p>
              </div>
              <Loader2 className="w-5 h-5 text-violet-400 animate-spin" />
            </div>
          )}

          {/* Step: Result */}
          {step === "result" && (
            <div className="mt-4 space-y-4 animate-scale-in">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={`text-xs ${PLATFORM_CONFIG[platform].bgClass} ${PLATFORM_CONFIG[platform].colorClass} border-0`}
                >
                  {PLATFORM_CONFIG[platform].label}
                </Badge>
                <Badge
                  variant="outline"
                  className="text-xs bg-white/5 border-white/10 text-muted-foreground"
                >
                  {TONE_CONFIG[tone].emoji} {TONE_CONFIG[tone].label}
                </Badge>
                <button
                  type="button"
                  onClick={() => setStep("tone")}
                  className="ml-auto text-xs text-violet-400 hover:text-violet-300 transition-colors"
                >
                  Regenerate ↺
                </button>
              </div>

              <Textarea
                value={captionText}
                onChange={(e) => setCaptionText(e.target.value)}
                rows={5}
                className="bg-white/5 border-white/10 focus:border-violet-500/50 text-foreground resize-none leading-relaxed"
              />

              <div className="flex flex-wrap gap-1.5">
                {hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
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
                      Copy
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowShare(true)}
                  className="border-white/10 rounded-xl"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>

              <Button
                onClick={handleSaveDraft}
                disabled={createCaption.isPending || !!savedId}
                className="w-full text-white font-semibold rounded-xl"
                style={{
                  background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
                }}
              >
                {createCaption.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : savedId ? (
                  <>
                    <Check className="w-4 h-4 mr-2 text-green-300" />
                    Saved as Draft
                  </>
                ) : (
                  "Save as Draft"
                )}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <SocialShareModal
        open={showShare}
        onClose={() => setShowShare(false)}
        captionText={captionText}
        hashtags={hashtags}
        platform={platform}
        eventName={event.name}
      />
    </>
  );
}
