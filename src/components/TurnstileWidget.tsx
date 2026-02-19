import { useEffect, useRef, useCallback } from 'react';

const TURNSTILE_SITE_KEY = '0x4AAAAAACd3WHkwNtMOiQnI';
const WIDGET_NATIVE_WIDTH = 300;
const WIDGET_NATIVE_HEIGHT = 65;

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
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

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
      size: 'flexible',
      theme: 'light',
    });
  }, [onVerify, onExpire, onError]);

  // Scale the widget to fit its container without causing layout overflow
  useEffect(() => {
    if (!wrapperRef.current || !containerRef.current) return;

    const applyScale = () => {
      const wrapperWidth = wrapperRef.current?.offsetWidth ?? WIDGET_NATIVE_WIDTH;
      const scale = Math.min(1, wrapperWidth / WIDGET_NATIVE_WIDTH);
      if (containerRef.current) {
        containerRef.current.style.transform = `scale(${scale})`;
        containerRef.current.style.transformOrigin = 'top left';
      }
      if (wrapperRef.current) {
        wrapperRef.current.style.height = `${WIDGET_NATIVE_HEIGHT * scale}px`;
      }
    };

    applyScale();
    const ro = new ResizeObserver(applyScale);
    ro.observe(wrapperRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (window.turnstile) {
      renderWidget();
      return;
    }

    const existing = document.querySelector('script[src*="turnstile"]');
    if (!existing) {
      window.onTurnstileLoad = renderWidget;
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad';
      script.async = true;
      document.head.appendChild(script);
    } else {
      window.onTurnstileLoad = renderWidget;
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try { window.turnstile.remove(widgetIdRef.current); } catch {}
      }
    };
  }, [renderWidget]);

  return (
    <div ref={wrapperRef} style={{ width: '100%', overflow: 'hidden', position: 'relative' }}>
      <div ref={containerRef} style={{ width: WIDGET_NATIVE_WIDTH }} />
    </div>
  );
}
