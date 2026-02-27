import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Loader2 } from "lucide-react";
import { useSaveProfile } from "../hooks/useQueries";
import { PlatformType, Tone } from "../backend.d";
import { toast } from "sonner";

interface ProfileSetupModalProps {
  open: boolean;
  onComplete: () => void;
}

export default function ProfileSetupModal({
  open,
  onComplete,
}: ProfileSetupModalProps) {
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [defaultPlatform, setDefaultPlatform] = useState<PlatformType>(
    PlatformType.instagram
  );
  const [defaultTone, setDefaultTone] = useState<Tone>(Tone.fun);

  const saveProfile = useSaveProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error("Please enter your name");
      return;
    }

    try {
      await saveProfile.mutateAsync({
        displayName: displayName.trim(),
        bio: bio.trim(),
        preferences: {
          defaultPlatform,
          defaultTone,
        },
      });
      toast.success("Welcome to EventSync AI! 🎉");
      onComplete();
    } catch (err) {
      toast.error("Failed to save profile. Please try again.");
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-md border-white/10"
        style={{
          background: "oklch(0.115 0.022 278)",
          boxShadow:
            "0 25px 50px rgba(0,0,0,0.6), 0 0 40px oklch(0.62 0.24 278 / 0.1)",
        }}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center mb-4 shadow-glow-sm">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <DialogTitle className="text-xl font-display text-foreground">
            Welcome to EventSync AI
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Let's set up your profile to personalize your experience.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="displayName" className="text-foreground/80 text-sm">
              Your Name *
            </Label>
            <Input
              id="displayName"
              placeholder="Enter your name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="bg-white/5 border-white/10 focus:border-violet-500/50 text-foreground placeholder:text-muted-foreground"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bio" className="text-foreground/80 text-sm">
              Bio <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="bio"
              placeholder="Tell us a bit about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={2}
              className="bg-white/5 border-white/10 focus:border-violet-500/50 text-foreground placeholder:text-muted-foreground resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-foreground/80 text-sm">
                Default Platform
              </Label>
              <Select
                value={defaultPlatform}
                onValueChange={(v) => setDefaultPlatform(v as PlatformType)}
              >
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={PlatformType.instagram}>📸 Instagram</SelectItem>
                  <SelectItem value={PlatformType.linkedIn}>💼 LinkedIn</SelectItem>
                  <SelectItem value={PlatformType.facebook}>📘 Facebook</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-foreground/80 text-sm">Default Tone</Label>
              <Select
                value={defaultTone}
                onValueChange={(v) => setDefaultTone(v as Tone)}
              >
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Tone.fun}>🎉 Fun</SelectItem>
                  <SelectItem value={Tone.professional}>💼 Professional</SelectItem>
                  <SelectItem value={Tone.emotional}>💫 Emotional</SelectItem>
                  <SelectItem value={Tone.formal}>🎩 Formal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            type="submit"
            disabled={saveProfile.isPending || !displayName.trim()}
            className="w-full mt-2 font-semibold rounded-xl text-white"
            style={{
              background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
            }}
          >
            {saveProfile.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Setting up...
              </>
            ) : (
              "Start Using EventSync AI ✨"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
