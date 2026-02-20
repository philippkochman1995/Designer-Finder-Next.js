import { useEffect, useRef, useCallback } from "react";

const TURNSTILE_SITE_KEY = "0x4AAAAAACd3WHkwNtMOiQnI";
const WIDGET_MIN_WIDTH = 300;

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
  onExpire?: () => void;
  onError?: () => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (container: string | HTMLElement, options: Record<string, unknown>) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
    onTurnstileLoad?: () => void;
  }
}

export function TurnstileWidget({ onVerify, onExpire, onError }: TurnstileWidgetProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  // Scale down when container is narrower than 300px
  const applyScale = useCallback(() => {
    const wrapper = wrapperRef.current;
    const mount = mountRef.current;
    if (!wrapper || !mount) return;

    const available = wrapper.offsetWidth;
    if (available < WIDGET_MIN_WIDTH && available > 0) {
      const scale = available / WIDGET_MIN_WIDTH;
      mount.style.transform = `scale(${scale})`;
      mount.style.transformOrigin = "top left";
      wrapper.style.height = `${Math.ceil(65 * scale)}px`;
    } else {
      mount.style.transform = "none";
      wrapper.style.height = "auto";
    }
  }, []);

  // Render the widget via explicit API
  const renderWidget = useCallback(() => {
    if (!mountRef.current || !window.turnstile) return;

    // Clean up previous instance
    if (widgetIdRef.current) {
      try { window.turnstile.remove(widgetIdRef.current); } catch {}
      widgetIdRef.current = null;
    }
    mountRef.current.innerHTML = "";

    widgetIdRef.current = window.turnstile.render(mountRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      size: "flexible",
      theme: "light",
      callback: onVerify,
      "expired-callback": onExpire,
      "error-callback": onError,
    });

    // Apply scale after render settles
    requestAnimationFrame(() => {
      applyScale();
      requestAnimationFrame(applyScale);
    });
  }, [onVerify, onExpire, onError, applyScale]);

  // Observe container resize for scaling
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const ro = new ResizeObserver(() => applyScale());
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, [applyScale]);

  // Load script (explicit mode) & render
  useEffect(() => {
    if (window.turnstile) {
      renderWidget();
      return;
    }

    window.onTurnstileLoad = renderWidget;
    if (!document.querySelector('script[src*="turnstile"]')) {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad";
      script.async = true;
      document.head.appendChild(script);
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try { window.turnstile.remove(widgetIdRef.current); } catch {}
      }
    };
  }, [renderWidget]);

  return (
    <div ref={wrapperRef} className="w-full overflow-hidden">
      <div ref={mountRef} />
    </div>
  );
}
