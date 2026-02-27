import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type {
  Event,
  CaptionDraft,
  Profile,
  MediaItem,
  EngagementRecord,
  Reminder,
  AISuggestion,
} from "../backend.d";
import { EventType } from "../backend.d";

// ─── Profile ────────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<Profile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: Profile) => {
      if (!actor) throw new Error("Actor not available");
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// ─── Events ─────────────────────────────────────────────────────────────────

export function useGetEvents() {
  const { actor, isFetching } = useActor();
  return useQuery<Event[]>({
    queryKey: ["events"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateEvent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (event: Event) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createEvent(event);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
    },
  });
}

// ─── Reminders ───────────────────────────────────────────────────────────────

export function useGetEventReminders(eventId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Reminder[]>({
    queryKey: ["reminders", eventId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEventReminders(eventId);
    },
    enabled: !!actor && !isFetching && !!eventId,
  });
}

export function useAcknowledgeReminder() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      reminderId,
      eventId,
    }: {
      reminderId: string;
      eventId: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await actor.acknowledgeReminder(reminderId);
      return eventId;
    },
    onSuccess: (eventId) => {
      qc.invalidateQueries({ queryKey: ["reminders", eventId] });
    },
  });
}

// ─── Media ───────────────────────────────────────────────────────────────────

export function useGetEventMedia(eventId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<MediaItem[]>({
    queryKey: ["media", eventId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEventMedia(eventId);
    },
    enabled: !!actor && !isFetching && !!eventId,
  });
}

export function useAddMediaItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (media: MediaItem) => {
      if (!actor) throw new Error("Actor not available");
      // Cast needed: ExternalBlob type divergence between the shared frontend type and generated actor type
      return actor.addMediaItem(media as Parameters<typeof actor.addMediaItem>[0]);
    },
    onSuccess: (_id, variables) => {
      qc.invalidateQueries({ queryKey: ["media", variables.eventId] });
    },
  });
}

// ─── Captions ────────────────────────────────────────────────────────────────

export function useGetEventCaptions(eventId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<CaptionDraft[]>({
    queryKey: ["captions", eventId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEventCaptions(eventId);
    },
    enabled: !!actor && !isFetching && !!eventId,
  });
}

export function useGetAllCaptions() {
  const { actor, isFetching } = useActor();
  const eventsQuery = useGetEvents();
  return useQuery<CaptionDraft[]>({
    queryKey: ["captions", "all"],
    queryFn: async () => {
      if (!actor || !eventsQuery.data) return [];
      const results = await Promise.all(
        eventsQuery.data.map((e) => actor.getEventCaptions(e.id)),
      );
      return results.flat();
    },
    enabled: !!actor && !isFetching && !!eventsQuery.data,
  });
}

export function useCreateCaption() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (caption: CaptionDraft) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createCaptionDraft(caption);
    },
    onSuccess: (_id, variables) => {
      qc.invalidateQueries({ queryKey: ["captions", variables.eventId] });
      qc.invalidateQueries({ queryKey: ["captions", "all"] });
    },
  });
}

export function useUpdateCaptionText() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      captionId,
      captionText,
      eventId,
    }: {
      captionId: string;
      captionText: string;
      eventId: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await actor.updateCaptionText(captionId, captionText);
      return eventId;
    },
    onSuccess: (eventId) => {
      qc.invalidateQueries({ queryKey: ["captions", eventId] });
      qc.invalidateQueries({ queryKey: ["captions", "all"] });
    },
  });
}

// ─── AI Suggestion ────────────────────────────────────────────────────────────

export function useGetAISuggestion(eventType: EventType) {
  const { actor, isFetching } = useActor();
  return useQuery<AISuggestion>({
    queryKey: ["ai-suggestion", eventType],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getAISuggestion(eventType);
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

// ─── Engagement ───────────────────────────────────────────────────────────────

export function useGetEventEngagement(eventId: string) {
  const { actor, isFetching } = useActor();
  return useQuery<EngagementRecord | null>({
    queryKey: ["engagement", eventId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getEventEngagement(eventId);
    },
    enabled: !!actor && !isFetching && !!eventId,
  });
}
