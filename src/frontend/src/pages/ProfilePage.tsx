import { useState, useEffect } from "react";
import { useGetCallerUserProfile, useSaveProfile } from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Save, User, Settings, Shield } from "lucide-react";
import { PlatformType, Tone } from "../backend.d";
import { toast } from "sonner";

export default function ProfilePage() {
  const { identity } = useInternetIdentity();
  const { data: profile, isLoading } = useGetCallerUserProfile();
  const saveProfile = useSaveProfile();

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [defaultPlatform, setDefaultPlatform] = useState<PlatformType>(PlatformType.instagram);
  const [defaultTone, setDefaultTone] = useState<Tone>(Tone.fun);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setBio(profile.bio);
      setDefaultPlatform(profile.preferences.defaultPlatform);
      setDefaultTone(profile.preferences.defaultTone);
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      toast.error("Display name is required");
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
      toast.success("Profile saved!");
    } catch {
      toast.error("Failed to save profile.");
    }
  };

  const initials = displayName
    ? displayName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : "ES";

  const principal = identity?.getPrincipal().toString();

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl sm:text-4xl text-foreground mb-1">
          Profile
        </h1>
        <p className="text-muted-foreground text-sm">
          Manage your account settings and preferences
        </p>
      </div>

      {/* Profile card */}
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-4 mb-6">
          <Avatar className="w-16 h-16 border-2 border-violet-500/30">
            <AvatarFallback className="bg-gradient-to-br from-violet-500 to-indigo-600 text-white text-xl font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            {isLoading ? (
              <>
                <Skeleton className="h-6 w-32 mb-1.5 skeleton-shimmer" />
                <Skeleton className="h-4 w-48 skeleton-shimmer" />
              </>
            ) : (
              <>
                <h2 className="text-foreground font-semibold text-lg">
                  {profile?.displayName ?? "Set your name"}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {profile?.bio || "No bio set"}
                </p>
              </>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-foreground/80 text-sm flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              Display Name
            </Label>
            {isLoading ? (
              <Skeleton className="h-10 rounded-xl skeleton-shimmer" />
            ) : (
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your display name"
                required
                className="bg-white/5 border-white/10 focus:border-violet-500/50 text-foreground"
              />
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-foreground/80 text-sm">Bio</Label>
            {isLoading ? (
              <Skeleton className="h-20 rounded-xl skeleton-shimmer" />
            ) : (
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                rows={3}
                className="bg-white/5 border-white/10 focus:border-violet-500/50 text-foreground resize-none"
              />
            )}
          </div>

          <div className="pt-2 border-t border-white/10">
            <h3 className="text-foreground font-medium text-sm flex items-center gap-1.5 mb-3">
              <Settings className="w-3.5 h-3.5 text-violet-400" />
              Content Preferences
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-foreground/80 text-sm">
                  Default Platform
                </Label>
                {isLoading ? (
                  <Skeleton className="h-10 rounded-xl skeleton-shimmer" />
                ) : (
                  <Select
                    value={defaultPlatform}
                    onValueChange={(v) => setDefaultPlatform(v as PlatformType)}
                  >
                    <SelectTrigger className="bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={PlatformType.instagram}>
                        📸 Instagram
                      </SelectItem>
                      <SelectItem value={PlatformType.linkedIn}>
                        💼 LinkedIn
                      </SelectItem>
                      <SelectItem value={PlatformType.facebook}>
                        📘 Facebook
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-foreground/80 text-sm">
                  Default Tone
                </Label>
                {isLoading ? (
                  <Skeleton className="h-10 rounded-xl skeleton-shimmer" />
                ) : (
                  <Select
                    value={defaultTone}
                    onValueChange={(v) => setDefaultTone(v as Tone)}
                  >
                    <SelectTrigger className="bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={Tone.fun}>🎉 Fun</SelectItem>
                      <SelectItem value={Tone.professional}>
                        💼 Professional
                      </SelectItem>
                      <SelectItem value={Tone.emotional}>
                        💫 Emotional
                      </SelectItem>
                      <SelectItem value={Tone.formal}>🎩 Formal</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
          </div>

          <Button
            type="submit"
            disabled={saveProfile.isPending || isLoading}
            className="w-full mt-2 text-white font-semibold rounded-xl"
            style={{
              background: "linear-gradient(135deg, oklch(0.52 0.24 278), oklch(0.48 0.22 300))",
            }}
          >
            {saveProfile.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Profile
              </>
            )}
          </Button>
        </form>
      </div>

      {/* Identity info */}
      {principal && (
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
              Internet Identity
            </span>
          </div>
          <p className="text-xs text-muted-foreground font-mono break-all">
            {principal}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            This is your unique, secure identity on the Internet Computer.
          </p>
        </div>
      )}
    </div>
  );
}
