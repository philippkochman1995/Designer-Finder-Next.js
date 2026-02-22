import { useCallback, useEffect, useRef } from "react";

import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { useAuth } from "@/contexts/AuthContext";

type EventType = "view" | "slideshow" | "click" | "contact" | "favorite";

interface AnalyticsEvent {
  designer_id: string;
  event_type: EventType;
  viewer_id: string | null;
  session_id: string;
  metadata: Json;
}

const STORAGE_KEY_SESSION = "analytics_session_id";
const STORAGE_KEY_TRACKED = "analytics_tracked_events";
const isBrowser = typeof window !== "undefined";

let globalSessionId: string | null = null;
let trackedEventsGlobal: Set<string> | null = null;

function createSessionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `session-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function ensureAnalyticsState(): { sessionId: string; trackedEvents: Set<string> } | null {
  if (!isBrowser) {
    return null;
  }

  if (!globalSessionId) {
    try {
      const storedSession = window.sessionStorage.getItem(STORAGE_KEY_SESSION);
      globalSessionId = storedSession || createSessionId();
      window.sessionStorage.setItem(STORAGE_KEY_SESSION, globalSessionId);
    } catch {
      globalSessionId = createSessionId();
    }
  }

  if (!trackedEventsGlobal) {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY_TRACKED);
      trackedEventsGlobal = new Set(JSON.parse(raw || "[]") as string[]);
    } catch {
      trackedEventsGlobal = new Set();
    }
  }

  return { sessionId: globalSessionId, trackedEvents: trackedEventsGlobal };
}

function persistTrackedEvents(trackedEvents: Set<string>) {
  if (!isBrowser) {
    return;
  }

  try {
    window.sessionStorage.setItem(STORAGE_KEY_TRACKED, JSON.stringify([...trackedEvents]));
  } catch {
    // Ignore storage write errors.
  }
}

export function useTrackEvent() {
  const { user } = useAuth();
  const eventBuffer = useRef<AnalyticsEvent[]>([]);
  const flushTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushEvents = useCallback(async () => {
    if (flushTimeout.current) {
      clearTimeout(flushTimeout.current);
      flushTimeout.current = null;
    }

    if (eventBuffer.current.length === 0) return;

    const eventsToSend = [...eventBuffer.current];
    eventBuffer.current = [];

    try {
      const { error } = await supabase.from("profile_analytics").insert(eventsToSend);
      if (error) {
        console.error("Analytics tracking error:", error);
        if (eventBuffer.current.length < 50) {
          eventBuffer.current.push(...eventsToSend);
        }
      }
    } catch (err) {
      console.error("Analytics tracking failed:", err);
    }
  }, []);

  const queueEvent = useCallback(
    (event: AnalyticsEvent) => {
      eventBuffer.current.push(event);

      if (eventBuffer.current.length >= 10) {
        void flushEvents();
      } else if (!flushTimeout.current) {
        flushTimeout.current = setTimeout(() => {
          void flushEvents();
        }, 2000);
      }
    },
    [flushEvents],
  );

  const trackEvent = useCallback(
    (eventType: EventType, designerId: string, metadata: Record<string, Json> = {}) => {
      const state = ensureAnalyticsState();
      if (!state) {
        return;
      }

      const dedupeKey = `${eventType}:${designerId}`;

      if (eventType === "view" && state.trackedEvents.has(dedupeKey)) {
        return;
      }

      if (eventType === "view") {
        state.trackedEvents.add(dedupeKey);
        persistTrackedEvents(state.trackedEvents);
      }

      queueEvent({
        designer_id: designerId,
        event_type: eventType,
        viewer_id: user?.id || null,
        session_id: state.sessionId,
        metadata: metadata as Json,
      });
    },
    [queueEvent, user?.id],
  );

  useEffect(() => {
    if (!isBrowser) {
      return undefined;
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        void flushEvents();
      }
    };

    const handleBeforeUnload = () => {
      void flushEvents();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      void flushEvents();
    };
  }, [flushEvents]);

  return { trackEvent };
}
