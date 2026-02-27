import { EventType, PlatformType, Tone } from "../backend.d";

export const EVENT_TYPE_CONFIG: Record<
  EventType,
  { label: string; emoji: string; colorClass: string; bgClass: string; dotColor: string }
> = {
  [EventType.birthday]: {
    label: "Birthday",
    emoji: "🎂",
    colorClass: "text-pink-300",
    bgClass: "bg-pink-500/20 border-pink-500/30",
    dotColor: "bg-pink-400",
  },
  [EventType.wedding]: {
    label: "Wedding",
    emoji: "💍",
    colorClass: "text-rose-300",
    bgClass: "bg-rose-500/20 border-rose-500/30",
    dotColor: "bg-rose-400",
  },
  [EventType.conference]: {
    label: "Conference",
    emoji: "🎤",
    colorClass: "text-blue-300",
    bgClass: "bg-blue-500/20 border-blue-500/30",
    dotColor: "bg-blue-400",
  },
  [EventType.concert]: {
    label: "Concert",
    emoji: "🎵",
    colorClass: "text-purple-300",
    bgClass: "bg-purple-500/20 border-purple-500/30",
    dotColor: "bg-purple-400",
  },
  [EventType.sports]: {
    label: "Sports",
    emoji: "⚡",
    colorClass: "text-green-300",
    bgClass: "bg-green-500/20 border-green-500/30",
    dotColor: "bg-green-400",
  },
  [EventType.party]: {
    label: "Party",
    emoji: "🎉",
    colorClass: "text-orange-300",
    bgClass: "bg-orange-500/20 border-orange-500/30",
    dotColor: "bg-orange-400",
  },
  [EventType.other]: {
    label: "Other",
    emoji: "📅",
    colorClass: "text-gray-300",
    bgClass: "bg-gray-500/20 border-gray-500/30",
    dotColor: "bg-gray-400",
  },
};

export const PLATFORM_CONFIG: Record<
  PlatformType,
  { label: string; colorClass: string; bgClass: string; gradientStyle?: string }
> = {
  [PlatformType.instagram]: {
    label: "Instagram",
    colorClass: "text-pink-300",
    bgClass: "bg-pink-500/20 border-pink-500/30",
    gradientStyle:
      "background: linear-gradient(135deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888); -webkit-background-clip: text; -webkit-text-fill-color: transparent;",
  },
  [PlatformType.linkedIn]: {
    label: "LinkedIn",
    colorClass: "text-blue-300",
    bgClass: "bg-blue-600/20 border-blue-500/30",
  },
  [PlatformType.facebook]: {
    label: "Facebook",
    colorClass: "text-blue-400",
    bgClass: "bg-blue-700/20 border-blue-600/30",
  },
};

export const TONE_CONFIG: Record<
  Tone,
  { label: string; description: string; emoji: string }
> = {
  [Tone.professional]: {
    label: "Professional",
    description: "Polished, credible & authoritative",
    emoji: "💼",
  },
  [Tone.fun]: {
    label: "Fun",
    description: "Playful, energetic & vibrant",
    emoji: "🎉",
  },
  [Tone.emotional]: {
    label: "Emotional",
    description: "Heartfelt, sincere & moving",
    emoji: "💫",
  },
  [Tone.formal]: {
    label: "Formal",
    description: "Dignified, elegant & ceremonious",
    emoji: "🎩",
  },
};

export function formatDateTime(ts: bigint): string {
  const d = new Date(Number(ts));
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime(ts: bigint): string {
  const d = new Date(Number(ts));
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

export function formatDateShort(ts: bigint): string {
  const d = new Date(Number(ts));
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function getDaysUntil(ts: bigint): number {
  const now = Date.now();
  const eventTime = Number(ts);
  return Math.ceil((eventTime - now) / (1000 * 60 * 60 * 24));
}

export function getCountdownLabel(ts: bigint): string {
  const days = getDaysUntil(ts);
  if (days < 0) return "Ended";
  if (days === 0) return "Today!";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

export function generateCaption(
  platform: PlatformType,
  tone: Tone,
  eventName: string,
  eventType: EventType,
  location: string,
): { captionText: string; hashtags: string[] } {
  const typeLabel = EVENT_TYPE_CONFIG[eventType].label;

  const templates: Partial<Record<`${PlatformType}_${Tone}`, string>> = {
    [`${PlatformType.instagram}_${Tone.fun}`]: `What an incredible day! 🎉 ${eventName} was everything and more! Living for these moments ✨ ${location} vibes all day!`,
    [`${PlatformType.instagram}_${Tone.emotional}`]: `Some moments stay with you forever 💫 ${eventName} reminded me why these connections matter. Grateful for every second. ${location} 🙏`,
    [`${PlatformType.instagram}_${Tone.professional}`]: `Proud to have been part of ${eventName} at ${location}. A truly memorable experience that reinforced ${typeLabel} excellence. 🌟`,
    [`${PlatformType.instagram}_${Tone.formal}`]: `It was an honor to attend ${eventName} held at ${location}. A distinguished occasion worth commemorating.`,
    [`${PlatformType.linkedIn}_${Tone.professional}`]: `Excited to share highlights from ${eventName} at ${location}. The ${typeLabel} community continues to inspire with innovative ideas and meaningful connections. Grateful for the experience and the people I met.`,
    [`${PlatformType.linkedIn}_${Tone.formal}`]: `I had the privilege of attending ${eventName} at ${location}. This ${typeLabel} exemplified excellence and fostered valuable professional dialogue among industry leaders.`,
    [`${PlatformType.linkedIn}_${Tone.fun}`]: `Had an amazing time at ${eventName} 🎉 ${location} was buzzing! Always great to connect with incredible people in the ${typeLabel} space. The energy was unmatched!`,
    [`${PlatformType.linkedIn}_${Tone.emotional}`]: `${eventName} was a deeply moving experience. Being surrounded by passionate people at ${location} reminded me of the power of community. These are the moments that shape us. 💙`,
    [`${PlatformType.facebook}_${Tone.fun}`]: `Had THE BEST time at ${eventName}! 🥳 ${location} was buzzing with amazing energy. Tag someone who should've been there! 🎊`,
    [`${PlatformType.facebook}_${Tone.emotional}`]: `From the bottom of my heart, ${eventName} was a special day. ${location} will always hold a dear place in my memories. So grateful for everyone who made it unforgettable. 💕`,
    [`${PlatformType.facebook}_${Tone.professional}`]: `Just wrapped up an incredible experience at ${eventName} in ${location}. The ${typeLabel} was absolutely world-class. Looking forward to what's next! 🌟`,
    [`${PlatformType.facebook}_${Tone.formal}`]: `We are pleased to share that ${eventName} was held successfully at ${location}. It was a distinguished gathering befitting the occasion. 🎩`,
  };

  const key = `${platform}_${tone}` as `${PlatformType}_${Tone}`;
  const captionText =
    templates[key] ||
    `What an incredible day! 🎉 ${eventName} was everything and more! Living for these moments ✨ ${location} vibes!`;

  const hashtagsByType: Record<EventType, string[]> = {
    [EventType.birthday]: ["BirthdayVibes", "CelebrationTime", "BirthdayParty", "SpecialDay", "PartyTime"],
    [EventType.wedding]: ["WeddingDay", "JustMarried", "LoveStory", "WeddingVibes", "ForeverTogether"],
    [EventType.conference]: ["TechTalks", "Innovation", "Networking", "ThoughtLeadership", "FutureForward"],
    [EventType.concert]: ["LiveMusic", "ConcertVibes", "MusicLife", "GoodTimes", "LightShow"],
    [EventType.sports]: ["GameDay", "TeamSpirit", "SportsLife", "Victory", "Athletics"],
    [EventType.party]: ["PartyVibes", "GoodTimes", "WeekendVibes", "CelebrationMode", "NightOut"],
    [EventType.other]: ["EventLife", "SpecialMoments", "CreateMemories", "GoodVibes", "Memories"],
  };

  const platformHashtags: Record<PlatformType, string[]> = {
    [PlatformType.instagram]: ["EventSyncAI", "ContentCreator"],
    [PlatformType.linkedIn]: ["ProfessionalDevelopment", "Networking"],
    [PlatformType.facebook]: ["SharingMoments", "MakingMemories"],
  };

  const hashtags = [
    ...hashtagsByType[eventType],
    ...platformHashtags[platform],
  ].slice(0, 7);

  return { captionText, hashtags };
}
