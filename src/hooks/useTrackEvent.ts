import { useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Json } from '@/integrations/supabase/types';

type EventType = 'view' | 'slideshow' | 'click' | 'contact' | 'favorite';

interface AnalyticsEvent {
  designer_id: string;
  event_type: EventType;
  viewer_id: string | null;
  session_id: string;
  metadata: Json;
}

// ── Module-level singletons (shared across all hook instances) ──

const STORAGE_KEY_SESSION = 'analytics_session_id';
const STORAGE_KEY_TRACKED = 'analytics_tracked_events';

function getSessionId(): string {
  if (typeof window === 'undefined') {
    return 'server-session';
  }

  let sessionId = sessionStorage.getItem(STORAGE_KEY_SESSION);
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem(STORAGE_KEY_SESSION, sessionId);
  }
  return sessionId;
}

// Singleton tracked-events set – one shared instance across all components
const trackedEventsGlobal: Set<string> = new Set(
  typeof window === 'undefined' ? [] : JSON.parse(sessionStorage.getItem(STORAGE_KEY_TRACKED) || '[]')
);

function markTracked(key: string) {
  trackedEventsGlobal.add(key);
  if (typeof window !== 'undefined') {
    sessionStorage.setItem(STORAGE_KEY_TRACKED, JSON.stringify([...trackedEventsGlobal]));
  }
}

function isTracked(key: string): boolean {
  return trackedEventsGlobal.has(key);
}

const globalSessionId = getSessionId();

export function useTrackEvent() {
  const { user } = useAuth();
  const eventBuffer = useRef<AnalyticsEvent[]>([]);
  const flushTimeout = useRef<number | null>(null);

  // Flush events to database
  const flushEvents = useCallback(async () => {
    if (flushTimeout.current) {
      clearTimeout(flushTimeout.current);
      flushTimeout.current = null;
    }

    if (eventBuffer.current.length === 0) return;

    const eventsToSend = [...eventBuffer.current];
    eventBuffer.current = [];

    try {
      const { error } = await supabase.from('profile_analytics').insert(eventsToSend);
      if (error) {
        console.error('Analytics tracking error:', error);
        // Re-add failed events to buffer for retry (limited)
        if (eventBuffer.current.length < 50) {
          eventBuffer.current.push(...eventsToSend);
        }
      }
    } catch (err) {
      console.error('Analytics tracking failed:', err);
    }
  }, []);

  // Queue event for sending
  const queueEvent = useCallback((event: AnalyticsEvent) => {
    eventBuffer.current.push(event);

    if (eventBuffer.current.length >= 10) {
      flushEvents();
    } else if (!flushTimeout.current) {
      flushTimeout.current = window.setTimeout(flushEvents, 2000);
    }
  }, [flushEvents]);

  // Main tracking function
  // Main tracking function
  const trackEvent = useCallback((
    eventType: EventType,
    designerId: string,
    metadata: Record<string, Json> = {}
  ) => {
    // Create deduplication key for session
    const dedupeKey = `${eventType}:${designerId}`;
    
    // Deduplicate view events per session
    if (eventType === 'view' && isTracked(dedupeKey)) {
      return;
    }
    
    // Mark as tracked for deduplication
    if (eventType === 'view') {
      markTracked(dedupeKey);
    }

    const event: AnalyticsEvent = {
      designer_id: designerId,
      event_type: eventType,
      viewer_id: user?.id || null,
      session_id: globalSessionId,
      metadata: metadata as Json,
    };

    queueEvent(event);
  }, [user?.id, queueEvent]);

  // Flush on unmount or page hide
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushEvents();
      }
    };

    const handleBeforeUnload = () => {
      flushEvents();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      flushEvents();
    };
  }, [flushEvents]);

  return { trackEvent };
}
