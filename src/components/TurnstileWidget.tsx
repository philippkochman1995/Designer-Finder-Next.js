import { useEffect, useRef, useCallback, useState } from 'react';

const TURNSTILE_SITE_KEY = '0x4AAAAAACd3WHkwNtMOiQnI';
const TURNSTILE_FLEX_MIN_WIDTH = 300;

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
  onExpire?: () => void;
  onError?: () => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
    onTurnstileLoad?: () => void;
  }
}

export function TurnstileWidget({ onVerify, onExpire, onError }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 360px)');
    const syncCompactMode = (matches: boolean) => setIsCompact(matches);

    syncCompactMode(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => syncCompactMode(event.matches);
    mediaQuery.addEventListener('change', handleChange);

    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const applyCompactScale = useCallback(() => {
    const container = containerRef.current;
    const widgetRoot = container?.firstElementChild as HTMLElement | null;

    if (!container || !widgetRoot) return;

    const width = container.getBoundingClientRect().width;
    const scale = width > 0 && width < TURNSTILE_COMPACT_WIDTH
      ? width / TURNSTILE_COMPACT_WIDTH
      : 1;

    if (scale < 1) {
      widgetRoot.style.transform = `scale(${scale})`;
      widgetRoot.style.transformOrigin = 'left top';
      widgetRoot.style.width = `${TURNSTILE_COMPACT_WIDTH}px`;
    } else {
      widgetRoot.style.removeProperty('transform');
      widgetRoot.style.removeProperty('transform-origin');
      widgetRoot.style.removeProperty('width');
    }
  }, []);

  const syncWidgetLayout = useCallback(() => {
    const container = containerRef.current;
    const mount = mountRef.current;

    if (!container || !mount) return;

    const renderedRoot = mount.firstElementChild as HTMLElement | null;
    if (!renderedRoot) return;

    const containerWidth = container.getBoundingClientRect().width;
    const measuredWidth = renderedRoot.getBoundingClientRect().width;
    const baseWidth = Math.max(Math.round(measuredWidth), TURNSTILE_DEFAULT_WIDTH);

    const scale = containerWidth > 0 && containerWidth < baseWidth
      ? containerWidth / baseWidth
      : 1;

    mount.style.width = `${baseWidth}px`;
    mount.style.transform = `scale(${scale})`;
    mount.style.transformOrigin = 'left top';

    const renderedHeight = renderedRoot.getBoundingClientRect().height || 65;
    container.style.minHeight = `${Math.ceil(renderedHeight * scale)}px`;
  }, []);

  const syncWidgetLayout = useCallback(() => {
    const container = containerRef.current;
    const mount = mountRef.current;

    if (!container || !mount) return;

    const renderedRoot = mount.firstElementChild as HTMLElement | null;
    if (!renderedRoot) return;

    const containerWidth = container.getBoundingClientRect().width;
    const measuredWidth = renderedRoot.getBoundingClientRect().width;
    const baseWidth = Math.max(Math.round(measuredWidth), TURNSTILE_DEFAULT_WIDTH);

    const scale = containerWidth > 0 && containerWidth < baseWidth
      ? containerWidth / baseWidth
      : 1;

    mount.style.width = `${baseWidth}px`;
    mount.style.transform = `scale(${scale})`;
    mount.style.transformOrigin = 'left top';

    const renderedHeight = renderedRoot.getBoundingClientRect().height || TURNSTILE_FALLBACK_HEIGHT;
    container.style.minHeight = `${Math.ceil(renderedHeight * scale)}px`;
  }, []);

  const renderWidget = useCallback(() => {
    if (!containerRef.current || !window.turnstile) return;

    if (widgetIdRef.current) {
      try { window.turnstile.remove(widgetIdRef.current); } catch {}
      widgetIdRef.current = null;
    }

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      callback: onVerify,
      'expired-callback': onExpire,
      'error-callback': onError,
      size: isCompact ? 'compact' : 'flexible',
      theme: 'light',
    });
  }, [isCompact, onVerify, onExpire, onError]);

  useEffect(() => {
    if (window.turnstile) {
      renderWidget();
      return;
    }

    window.onTurnstileLoad = renderWidget;
    const existing = document.querySelector('script[src*="turnstile"]');
    window.onTurnstileLoad = renderWidget;

    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad';
      script.async = true;
      document.head.appendChild(script);
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try { window.turnstile.remove(widgetIdRef.current); } catch {}
      }
    };
  }, [renderWidget]);

  return <div ref={containerRef} className="w-full" />;
}
