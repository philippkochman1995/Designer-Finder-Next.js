import { useEffect, useRef, useCallback } from "react";

// Cloudflare Site Key für Turnstile
const TURNSTILE_SITE_KEY = "0x4AAAAAACd3WHkwNtMOiQnI";

// "Normale" Basisbreite des Turnstile-Widgets (flexible rendert typischerweise um diese Größe)
const TURNSTILE_BASE_WIDTH = 300;

// Unterhalb dieser Viewport-Breite wird zusätzlich skaliert
const TURNSTILE_SCALE_BREAKPOINT = 415;

// Fallback-Höhe, falls Widget-Höhe noch nicht sauber gemessen werden kann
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
  // Outer-Container (für verfügbare Breite + minHeight)
  const containerRef = useRef<HTMLDivElement>(null);

  // Mount-Container, in den Turnstile tatsächlich rendert
  const mountRef = useRef<HTMLDivElement>(null);

  // Referenz auf die Widget-ID von Cloudflare
  const widgetIdRef = useRef<string | null>(null);

  // Kernlogik: skaliert das Widget abhängig von Viewport + Container
  const syncWidgetScale = useCallback(() => {
    const container = containerRef.current;
    const mount = mountRef.current;

    if (!container || !mount) return;

    // Das echte, von Turnstile gerenderte DOM-Element
    const renderedRoot = mount.firstElementChild as HTMLElement | null;
    if (!renderedRoot) return;

    // Viewport- und Container-Breiten messen
    const viewportWidth = window.innerWidth;
    const containerWidth = container.getBoundingClientRect().width;

    // Tatsächlich gerenderte Widget-Breite messen
    const measuredWidth = renderedRoot.getBoundingClientRect().width;

    // Basisbreite mindestens 300 halten
    const baseWidth = Math.max(Math.round(measuredWidth), TURNSTILE_BASE_WIDTH);

    // 1) Viewport-Skalierung: unter 415px runter skalieren
    const viewportScale = viewportWidth < TURNSTILE_SCALE_BREAKPOINT ? viewportWidth / TURNSTILE_SCALE_BREAKPOINT : 1;

    // 2) Container-Skalierung: falls Container schmaler als Widget-Basis
    const containerScale = containerWidth > 0 && containerWidth < baseWidth ? containerWidth / baseWidth : 1;

    // Kleinstes sinnvolles Scale nehmen, aber nie > 1
    const scale = Math.min(1, viewportScale, containerScale);

    // Breite fixieren + transform anwenden
    mount.style.width = `${baseWidth}px`;
    mount.style.transform = scale < 1 ? `scale(${scale})` : "none";
    mount.style.transformOrigin = "center top";

    // Höhe des Wrappers an skalierte Widget-Höhe anpassen (gegen Abschneiden)
    const renderedHeight = renderedRoot.getBoundingClientRect().height || TURNSTILE_FALLBACK_HEIGHT;
    container.style.minHeight = `${Math.ceil(renderedHeight * scale)}px`;
  }, []);

  // Rendert/neu-rendert Turnstile
  const renderWidget = useCallback(() => {
    if (!mountRef.current || !window.turnstile) return;

    // Vorhandenes Widget entfernen, um Duplikate zu verhindern
    if (widgetIdRef.current) {
      try {
        window.turnstile.remove(widgetIdRef.current);
      } catch {}
      widgetIdRef.current = null;
    }

    // Mount leeren und neu rendern
    mountRef.current.innerHTML = "";

    widgetIdRef.current = window.turnstile.render(mountRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      callback: onVerify,
      "expired-callback": onExpire,
      "error-callback": onError,
      size: "flexible",
      theme: "light",
    });

    // Nach Render 2x raf, damit Late-Layout/iframe-Init besser eingefangen wird
    requestAnimationFrame(() => {
      syncWidgetScale();
      requestAnimationFrame(syncWidgetScale);
    });
  }, [onVerify, onExpire, onError, syncWidgetScale]);

  // Beobachtet Layout-/DOM-Änderungen und skaliert nach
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

  // Lädt Turnstile-Script (falls noch nicht da) und rendert danach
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

    // Cleanup bei Unmount
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {}
      }
    };
  }, [renderWidget]);

  // Wrapper + Mount
  return (
    <div ref={containerRef} className="turnstile-widget w-full overflow-hidden">
      <div ref={mountRef} className="turnstile-mount mx-auto" />
    </div>
  );
}
