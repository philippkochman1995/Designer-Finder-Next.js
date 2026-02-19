import { useEffect, useRef, useCallback } from 'react';

const TURNSTILE_SITE_KEY = '0x4AAAAAACd3WHkwNtMOiQnI';
const TURNSTILE_COMPACT_WIDTH = 150;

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
  const widgetIdRef = useRef<string | null>(null);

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
      size: 'compact',
      theme: 'light',
    });

    requestAnimationFrame(applyCompactScale);
  }, [applyCompactScale, onVerify, onExpire, onError]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => applyCompactScale());
    observer.observe(container);

    return () => observer.disconnect();
  }, [applyCompactScale]);

  useEffect(() => {
    if (window.turnstile) {
      renderWidget();
      return;
    }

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

  return <div ref={containerRef} className="turnstile-widget w-full overflow-hidden" />;
}
