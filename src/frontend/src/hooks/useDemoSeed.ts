import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";
import { EventStatus, EventType } from "../backend.d";
import type { Event } from "../backend.d";

const SEED_KEY = "eventsync_seeded_v1";

export function useDemoSeed() {
  const { identity } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  const hasSeeded = useRef(false);

  useEffect(() => {
    if (!identity || !actor || isFetching || hasSeeded.current) return;

    const principal = identity.getPrincipal().toString();
    const seedKey = `${SEED_KEY}_${principal}`;
    if (localStorage.getItem(seedKey)) return;

    hasSeeded.current = true;

    const seed = async () => {
      try {
        const now = Date.now();
        const day = 24 * 60 * 60 * 1000;

        const sampleEvents: Omit<Event, "owner">[] = [
          {
            id: crypto.randomUUID(),
            name: "Sofia's Birthday Bash 🎂",
            dateTime: BigInt(now + 7 * day),
            location: "Rooftop Garden, Downtown",
            eventType: EventType.birthday,
            status: EventStatus.upcoming,
            createdAt: BigInt(now),
          },
          {
            id: crypto.randomUUID(),
            name: "TechSummit 2026",
            dateTime: BigInt(now + 14 * day),
            location: "Innovation Hub, Convention Center",
            eventType: EventType.conference,
            status: EventStatus.upcoming,
            createdAt: BigInt(now),
          },
          {
            id: crypto.randomUUID(),
            name: "James & Emma's Wedding 💍",
            dateTime: BigInt(now + 30 * day),
            location: "Château de Belle Vue, Vineyard Estate",
            eventType: EventType.wedding,
            status: EventStatus.upcoming,
            createdAt: BigInt(now),
          },
        ];

        const ownerPrincipal = identity.getPrincipal();

        await Promise.all(
          sampleEvents.map((e) =>
            actor.createEvent({ ...e, owner: ownerPrincipal }),
          ),
        );

        localStorage.setItem(seedKey, "true");
        qc.invalidateQueries({ queryKey: ["events"] });
      } catch (err) {
        console.error("Demo seed failed:", err);
        hasSeeded.current = false;
      }
    };

    void seed();
  }, [identity, actor, isFetching, qc]);
}
