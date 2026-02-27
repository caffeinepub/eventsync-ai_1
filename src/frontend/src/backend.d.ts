import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface UserPreferences {
    defaultTone: Tone;
    defaultPlatform: PlatformType;
}
export interface Event {
    id: string;
    status: EventStatus;
    owner: Principal;
    name: string;
    createdAt: bigint;
    dateTime: bigint;
    location: string;
    eventType: EventType;
}
export interface CaptionDraft {
    id: string;
    eventId: string;
    hashtags: Array<string>;
    owner: Principal;
    createdAt: bigint;
    tone: Tone;
    platform: PlatformType;
    isDraft: boolean;
    updatedAt: bigint;
    captionText: string;
    emojiFormatted: boolean;
}
export interface Profile {
    bio: string;
    displayName: string;
    preferences: UserPreferences;
    avatarUrl?: string;
}
export interface MediaItem {
    id: string;
    eventId: string;
    owner: Principal;
    blob: ExternalBlob;
    fileName: string;
    fileType: string;
    isHighlight: boolean;
    uploadedAt: bigint;
    orderIndex: bigint;
}
export interface EngagementRecord {
    eventId: string;
    shares: bigint;
    impressions: bigint;
    platform: PlatformType;
    likes: bigint;
}
export interface Reminder {
    id: string;
    eventId: string;
    createdAt: bigint;
    acknowledged: boolean;
    reminderType: ReminderType;
    message: string;
}
export interface AISuggestion {
    suggestedPlatform: PlatformType;
    platformReason: string;
    suggestedPostTime: string;
}
export enum EventStatus {
    upcoming = "upcoming",
    past = "past",
    ongoing = "ongoing"
}
export enum EventType {
    concert = "concert",
    other = "other",
    conference = "conference",
    wedding = "wedding",
    birthday = "birthday",
    party = "party",
    sports = "sports"
}
export enum PlatformType {
    linkedIn = "linkedIn",
    instagram = "instagram",
    facebook = "facebook"
}
export enum ReminderType {
    twentyFourHour = "twentyFourHour",
    twoHour = "twoHour",
    duringEvent = "duringEvent",
    afterEvent = "afterEvent"
}
export enum Tone {
    fun = "fun",
    professional = "professional",
    emotional = "emotional",
    formal = "formal"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    acknowledgeReminder(reminderId: string): Promise<void>;
    addMediaItem(media: MediaItem): Promise<string>;
    addOrUpdateEngagement(record: EngagementRecord): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCaptionDraft(caption: CaptionDraft): Promise<string>;
    createEvent(event: Event): Promise<string>;
    getAISuggestion(eventType: EventType): Promise<AISuggestion>;
    getCallerEvents(): Promise<Array<Event>>;
    getCallerUserProfile(): Promise<Profile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEventCaptions(eventId: string): Promise<Array<CaptionDraft>>;
    getEventEngagement(eventId: string): Promise<EngagementRecord | null>;
    getEventMedia(eventId: string): Promise<Array<MediaItem>>;
    getEventReminders(eventId: string): Promise<Array<Reminder>>;
    getUserProfile(user: Principal): Promise<Profile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: Profile): Promise<void>;
    updateCaptionText(captionId: string, captionText: string): Promise<void>;
}
