import { useEffect, useRef, useCallback } from "react";

const TURNSTILE_SITE_KEY = "0x4AAAAAACd3WHkwNtMOiQnI";
const COMPACT_BREAKPOINT = 400;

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
  const currentSizeRef = useRef<"flexible" | "compact" | null>(null);

  const getDesiredSize = useCallback((): "flexible" | "compact" => {
    const wrapper = wrapperRef.current;
    if (!wrapper || wrapper.offsetWidth === 0) {
      // Fallback: use window width when container hasn't laid out yet
      return window.innerWidth < COMPACT_BREAKPOINT ? "compact" : "flexible";
    }
    return wrapper.offsetWidth < COMPACT_BREAKPOINT ? "compact" : "flexible";
  }, []);

  const renderWidget = useCallback((size: "flexible" | "compact") => {
    if (!mountRef.current || !window.turnstile) return;

    // Clean up previous instance
    if (widgetIdRef.current) {
      try { window.turnstile.remove(widgetIdRef.current); } catch {}
      widgetIdRef.current = null;
    }
    mountRef.current.innerHTML = "";
    currentSizeRef.current = size;

    widgetIdRef.current = window.turnstile.render(mountRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      size,
      theme: "light",
      callback: onVerify,
      "expired-callback": onExpire,
      "error-callback": onError,
    });
  }, [onVerify, onExpire, onError]);

  // Observe container resize – switch between compact/flexible
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const ro = new ResizeObserver(() => {
      const desired = getDesiredSize();
      // Also handle first layout (currentSizeRef is null)
      if (currentSizeRef.current !== desired) {
        renderWidget(desired);
      }
    });
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, [getDesiredSize, renderWidget]);

  // Load script & initial render
  useEffect(() => {
    const doRender = () => {
      // Delay slightly to ensure layout is ready
      requestAnimationFrame(() => {
        renderWidget(getDesiredSize());
      });
    };

    if (window.turnstile) {
      doRender();
      return;
    }

    window.onTurnstileLoad = doRender;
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
  }, [renderWidget, getDesiredSize]);

  return (
    <div ref={wrapperRef} className="w-full overflow-hidden">
      <div ref={mountRef} />
    </div>
  );
}
