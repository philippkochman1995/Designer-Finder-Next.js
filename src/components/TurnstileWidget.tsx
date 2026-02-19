import { useEffect, useRef, useCallback } from "react";

const TURNSTILE_SITE_KEY = "0x4AAAAAACd3WHkwNtMOiQnI";
const TURNSTILE_BASE_WIDTH = 300;
const TURNSTILE_SCALE_BREAKPOINT = 415;
const TURNSTILE_FALLBACK_HEIGHT = 65;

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

  const syncWidgetScale = useCallback(() => {
    const container = containerRef.current;
    const mount = mountRef.current;

    if (!container || !mount) return;

    const renderedRoot = mount.firstElementChild as HTMLElement | null;
    if (!renderedRoot) return;

    const viewportWidth = window.innerWidth;
    const containerWidth = container.getBoundingClientRect().width;
    const measuredWidth = renderedRoot.getBoundingClientRect().width;
    const baseWidth = Math.max(Math.round(measuredWidth), TURNSTILE_BASE_WIDTH);

    const viewportScale = viewportWidth < TURNSTILE_SCALE_BREAKPOINT ? viewportWidth / TURNSTILE_SCALE_BREAKPOINT : 1;
    const containerScale = containerWidth > 0 && containerWidth < baseWidth ? containerWidth / baseWidth : 1;
    const scale = Math.min(1, viewportScale, containerScale);

    mount.style.width = `${baseWidth}px`;
    mount.style.transform = scale < 1 ? `scale(${scale})` : "none";
    mount.style.transformOrigin = "center top";

    const renderedHeight = renderedRoot.getBoundingClientRect().height || TURNSTILE_FALLBACK_HEIGHT;
    container.style.minHeight = `${Math.ceil(renderedHeight * scale)}px`;
  }, []);

  const renderWidget = useCallback(() => {
    if (!mountRef.current || !window.turnstile) return;

    if (widgetIdRef.current) {
      try {
        window.turnstile.remove(widgetIdRef.current);
      } catch {}
      widgetIdRef.current = null;
    }

    mountRef.current.innerHTML = "";

    widgetIdRef.current = window.turnstile.render(mountRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      callback: onVerify,
      "expired-callback": onExpire,
      "error-callback": onError,
      size: "flexible",
      theme: "light",
    });

    requestAnimationFrame(() => {
      syncWidgetScale();
      requestAnimationFrame(syncWidgetScale);
    });
  }, [onVerify, onExpire, onError, syncWidgetScale]);

  useEffect(() => {
    const container = containerRef.current;
    const mount = mountRef.current;

    if (!container || !mount || typeof ResizeObserver === "undefined") return;

    const onWindowResize = () => syncWidgetScale();
    window.addEventListener("resize", onWindowResize);

    const resizeObserver = new ResizeObserver(() => syncWidgetScale());
    resizeObserver.observe(container);

    const mutationObserver = new MutationObserver(() => syncWidgetScale());
    mutationObserver.observe(mount, { childList: true, subtree: true, attributes: true });

    return () => {
      window.removeEventListener("resize", onWindowResize);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [syncWidgetScale]);

  useEffect(() => {
    if (window.turnstile) {
      renderWidget();
      return;
    }

    window.onTurnstileLoad = renderWidget;
    const existing = document.querySelector('script[src*="turnstile"]');

    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad";
      script.async = true;
      document.head.appendChild(script);
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {}
      }
    };
  }, [renderWidget]);

  return (
    <div ref={containerRef} className="turnstile-widget w-full overflow-hidden">
      <div ref={mountRef} className="turnstile-mount mx-auto" />
    </div>
  );
}
